<?php
// backend/api/pumper/transaction.php

require_once '../../config/api_helper.php';
require_once '../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(["error" => "Method not allowed"], 405);
}

$input = get_json_input();
$vehicleId = (int)($input['vehicle_id'] ?? 0);
$pumperId = (int)($input['pumper_id'] ?? 0);
$stationId = trim($input['station_id'] ?? '');
$litersPumped = (float)($input['liters_pumped'] ?? 0);

if (empty($vehicleId) || empty($pumperId) || empty($stationId) || $litersPumped <= 0) {
    send_json(["error" => "All fields (vehicle_id, pumper_id, station_id, liters_pumped) are required, and liters must be greater than 0"], 400);
}

try {
    // Start database transaction
    $pdo->beginTransaction();

    // Determine the start of the current week (Sunday 00:00:00)
    $today = new DateTime();
    $dayOfWeek = (int)$today->format('w');
    $today->setTime(0, 0, 0);
    $today->modify("-$dayOfWeek days");
    $weekStart = $today->format('Y-m-d H:i:s');

    // Query vehicle detail (lock for update to prevent race conditions)
    $query = "
        SELECT 
            v.id, 
            v.vehicle_number, 
            v.vehicle_category, 
            v.fuel_type, 
            q.weekly_limit_liters,
            COALESCE((
                SELECT SUM(liters_pumped) 
                FROM fuel_transactions 
                WHERE vehicle_id = v.id AND transaction_date >= :week_start
            ), 0) AS liters_pumped_this_week
        FROM vehicles v
        JOIN quotas q ON v.vehicle_category = q.vehicle_category
        WHERE v.id = :vehicle_id
        FOR UPDATE
    ";

    $stmt = $pdo->prepare($query);
    $stmt->execute([
        'vehicle_id' => $vehicleId,
        'week_start' => $weekStart
    ]);
    $vehicle = $stmt->fetch();

    if (!$vehicle) {
        $pdo->rollBack();
        send_json(["error" => "Vehicle not found"], 404);
    }

    $weeklyLimit = (float)$vehicle['weekly_limit_liters'];
    $pumpedBefore = (float)$vehicle['liters_pumped_this_week'];
    $remainingBefore = max(0.0, $weeklyLimit - $pumpedBefore);

    if ($litersPumped > $remainingBefore) {
        $pdo->rollBack();
        send_json(["error" => "Transaction denied: Requested amount ($litersPumped L) exceeds remaining weekly quota ($remainingBefore L)"], 400);
    }

    // Insert transaction
    $newRemaining = $remainingBefore - $litersPumped;
    $stmt = $pdo->prepare("
        INSERT INTO fuel_transactions (vehicle_id, pumper_id, station_id, liters_pumped, remaining_quota)
        VALUES (?, ?, ?, ?, ?)
    ");
    $stmt->execute([$vehicleId, $pumperId, $stationId, $litersPumped, $newRemaining]);
    $transactionId = $pdo->lastInsertId();

    // Commit transaction
    $pdo->commit();

    send_json([
        "message" => "Fuel transaction processed successfully",
        "transaction" => [
            "id" => (int)$transactionId,
            "vehicle_number" => $vehicle['vehicle_number'],
            "fuel_type" => $vehicle['fuel_type'],
            "liters_pumped" => $litersPumped,
            "remaining_quota" => $newRemaining,
            "transaction_date" => date('Y-m-d H:i:s')
        ]
    ], 201);

} catch (Exception $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    send_json(["error" => "Database error: " . $e->getMessage()], 500);
}
