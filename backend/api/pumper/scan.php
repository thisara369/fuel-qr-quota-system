<?php
// backend/api/pumper/scan.php

require_once '../../config/api_helper.php';
require_once '../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    send_json(["error" => "Method not allowed"], 405);
}

$token = trim($_GET['qr_code_token'] ?? '');

if (empty($token)) {
    send_json(["error" => "QR code token is required"], 400);
}

try {
    // Determine the start of the current week (Sunday 00:00:00)
    $today = new DateTime();
    $dayOfWeek = (int)$today->format('w'); // 0 (Sunday) to 6 (Saturday)
    $today->setTime(0, 0, 0);
    $today->modify("-$dayOfWeek days");
    $weekStart = $today->format('Y-m-d H:i:s');

    // Query vehicle, join quota and owner details
    $query = "
        SELECT 
            v.id, 
            v.vehicle_number, 
            v.chassis_number, 
            v.vehicle_category, 
            v.fuel_type, 
            v.qr_code_token,
            u.name AS owner_name,
            u.nic AS owner_nic,
            u.mobile AS owner_mobile,
            q.weekly_limit_liters,
            COALESCE((
                SELECT SUM(liters_pumped) 
                FROM fuel_transactions 
                WHERE vehicle_id = v.id AND transaction_date >= :week_start
            ), 0) AS liters_pumped_this_week
        FROM vehicles v
        JOIN users u ON v.user_id = u.id
        JOIN quotas q ON v.vehicle_category = q.vehicle_category
        WHERE v.qr_code_token = :token
    ";

    $stmt = $pdo->prepare($query);
    $stmt->execute([
        'token' => $token,
        'week_start' => $weekStart
    ]);
    $vehicle = $stmt->fetch();

    if (!$vehicle) {
        send_json(["error" => "Invalid QR Code or vehicle not found"], 404);
    }

    $weeklyLimit = (float)$vehicle['weekly_limit_liters'];
    $pumped = (float)$vehicle['liters_pumped_this_week'];
    $remaining = max(0.0, $weeklyLimit - $pumped);

    send_json([
        "vehicle" => [
            "id" => (int)$vehicle['id'],
            "vehicle_number" => $vehicle['vehicle_number'],
            "chassis_number" => $vehicle['chassis_number'],
            "vehicle_category" => $vehicle['vehicle_category'],
            "fuel_type" => $vehicle['fuel_type'],
            "owner_name" => $vehicle['owner_name'],
            "owner_nic" => $vehicle['owner_nic'],
            "owner_mobile" => $vehicle['owner_mobile'],
            "weekly_limit" => $weeklyLimit,
            "liters_pumped_this_week" => $pumped,
            "remaining_quota" => $remaining
        ]
    ], 200);

} catch (PDOException $e) {
    send_json(["error" => "Database error: " . $e->getMessage()], 500);
}
