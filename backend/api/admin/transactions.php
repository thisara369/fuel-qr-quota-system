<?php
// backend/api/admin/transactions.php

require_once '../../config/api_helper.php';
require_once '../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    send_json(["error" => "Method not allowed"], 405);
}

try {
    $query = "
        SELECT 
            t.id,
            t.station_id,
            t.liters_pumped,
            t.remaining_quota,
            t.transaction_date,
            v.vehicle_number,
            v.vehicle_category,
            v.fuel_type,
            u_owner.name AS owner_name,
            u_owner.nic AS owner_nic,
            u_pumper.name AS pumper_name
        FROM fuel_transactions t
        JOIN vehicles v ON t.vehicle_id = v.id
        JOIN users u_owner ON v.user_id = u_owner.id
        JOIN users u_pumper ON t.pumper_id = u_pumper.id
        ORDER BY t.transaction_date DESC
    ";

    $transactions = $pdo->query($query)->fetchAll();
    
    // Cast variables correctly for JS consistency
    $formatted = [];
    foreach ($transactions as $row) {
        $formatted[] = [
            "id" => (int)$row['id'],
            "station_id" => $row['station_id'],
            "liters_pumped" => (float)$row['liters_pumped'],
            "remaining_quota" => (float)$row['remaining_quota'],
            "transaction_date" => $row['transaction_date'],
            "vehicle_number" => $row['vehicle_number'],
            "vehicle_category" => $row['vehicle_category'],
            "fuel_type" => $row['fuel_type'],
            "owner_name" => $row['owner_name'],
            "owner_nic" => $row['owner_nic'],
            "pumper_name" => $row['pumper_name']
        ];
    }

    send_json(["transactions" => $formatted], 200);

} catch (PDOException $e) {
    send_json(["error" => "Database error: " . $e->getMessage()], 500);
}
