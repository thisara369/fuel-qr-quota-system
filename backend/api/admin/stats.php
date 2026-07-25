<?php
// backend/api/admin/stats.php

require_once '../../config/api_helper.php';
require_once '../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    send_json(["error" => "Method not allowed"], 405);
}

try {
    // Determine the start of the current week (Sunday 00:00:00)
    $today = new DateTime();
    $dayOfWeek = (int)$today->format('w');
    $today->setTime(0, 0, 0);
    $today->modify("-$dayOfWeek days");
    $weekStart = $today->format('Y-m-d H:i:s');

    // 1. Total registered vehicles
    $totalVehicles = (int)$pdo->query("SELECT COUNT(*) FROM vehicles")->fetchColumn();

    // 2. Total registered users (role='user')
    $totalUsers = (int)$pdo->query("SELECT COUNT(*) FROM users WHERE role = 'user'")->fetchColumn();

    // 3. Daily fuel pumped (today)
    $dailyFuel = (float)$pdo->query("SELECT COALESCE(SUM(liters_pumped), 0) FROM fuel_transactions WHERE DATE(transaction_date) = CURDATE()")->fetchColumn();

    // 4. Weekly fuel pumped (this week)
    $stmt = $pdo->prepare("SELECT COALESCE(SUM(liters_pumped), 0) FROM fuel_transactions WHERE transaction_date >= ?");
    $stmt->execute([$weekStart]);
    $weeklyFuel = (float)$stmt->fetchColumn();

    // 5. Active stations count
    $totalStations = (int)$pdo->query("SELECT COUNT(DISTINCT station_id) FROM fuel_transactions")->fetchColumn();

    // 6. Fuel by category
    $categoryData = $pdo->query("
        SELECT v.vehicle_category, COALESCE(SUM(t.liters_pumped), 0) AS total_liters
        FROM quotas q
        LEFT JOIN vehicles v ON q.vehicle_category = v.vehicle_category
        LEFT JOIN fuel_transactions t ON v.id = t.vehicle_id
        GROUP BY q.vehicle_category
    ")->fetchAll();

    // 7. Fuel by type (Petrol vs Diesel)
    $fuelTypeData = $pdo->query("
        SELECT v.fuel_type, COALESCE(SUM(t.liters_pumped), 0) AS total_liters
        FROM fuel_transactions t
        JOIN vehicles v ON t.vehicle_id = v.id
        GROUP BY v.fuel_type
    ")->fetchAll();

    send_json([
        "stats" => [
            "total_vehicles" => $totalVehicles,
            "total_users" => $totalUsers,
            "daily_fuel_liters" => $dailyFuel,
            "weekly_fuel_liters" => $weeklyFuel,
            "active_stations" => $totalStations
        ],
        "by_category" => $categoryData,
        "by_fuel_type" => $fuelTypeData
    ], 200);

} catch (PDOException $e) {
    send_json(["error" => "Database error: " . $e->getMessage()], 500);
}
