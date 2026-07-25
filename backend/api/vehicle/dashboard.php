<?php
// backend/api/vehicle/dashboard.php

require_once '../../config/api_helper.php';
require_once '../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    send_json(["error" => "Method not allowed"], 405);
}

$userId = (int)($_GET['user_id'] ?? 0);

if (empty($userId)) {
    send_json(["error" => "User ID is required"], 400);
}

try {
    // Determine the start of the current week (Sunday 00:00:00)
    $today = new DateTime();
    $dayOfWeek = (int)$today->format('w'); // 0 (Sunday) to 6 (Saturday)
    $today->setTime(0, 0, 0);
    $today->modify("-$dayOfWeek days");
    $weekStart = $today->format('Y-m-d H:i:s');

    // Query vehicles and calculate total fuel pumped in the current week
    $query = "
        SELECT 
            v.id, 
            v.vehicle_number, 
            v.chassis_number, 
            v.vehicle_category, 
            v.fuel_type, 
            v.qr_code_token, 
            v.created_at,
            q.weekly_limit_liters,
            COALESCE((
                SELECT SUM(liters_pumped) 
                FROM fuel_transactions 
                WHERE vehicle_id = v.id AND transaction_date >= :week_start
            ), 0) AS liters_pumped_this_week
        FROM vehicles v
        JOIN quotas q ON v.vehicle_category = q.vehicle_category
        WHERE v.user_id = :user_id
        ORDER BY v.created_at DESC
    ";

    $stmt = $pdo->prepare($query);
    $stmt->execute([
        'user_id' => $userId,
        'week_start' => $weekStart
    ]);
    $vehicles = $stmt->fetchAll();

    // Map through results to include calculated remaining quota
    $responseVehicles = [];
    foreach ($vehicles as $v) {
        $weeklyLimit = (float)$v['weekly_limit_liters'];
        $pumped = (float)$v['liters_pumped_this_week'];
        $remaining = max(0.0, $weeklyLimit - $pumped);

        $responseVehicles[] = [
            "id" => (int)$v['id'],
            "vehicle_number" => $v['vehicle_number'],
            "chassis_number" => $v['chassis_number'],
            "vehicle_category" => $v['vehicle_category'],
            "fuel_type" => $v['fuel_type'],
            "qr_code_token" => $v['qr_code_token'],
            "created_at" => $v['created_at'],
            "weekly_limit" => $weeklyLimit,
            "liters_pumped_this_week" => $pumped,
            "remaining_quota" => $remaining
        ];
    }

    send_json([
        "vehicles" => $responseVehicles,
        "week_start" => $weekStart
    ], 200);

} catch (PDOException $e) {
    send_json(["error" => "Database error: " . $e->getMessage()], 500);
}
