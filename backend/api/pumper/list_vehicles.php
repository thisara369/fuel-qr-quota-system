<?php
// backend/api/pumper/list_vehicles.php

require_once '../../config/api_helper.php';
require_once '../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    send_json(["error" => "Method not allowed"], 405);
}

try {
    // Return basic vehicle info and their tokens for simulation convenience
    $query = "
        SELECT 
            v.id, 
            v.vehicle_number, 
            v.vehicle_category, 
            v.fuel_type, 
            v.qr_code_token,
            u.name AS owner_name
        FROM vehicles v
        JOIN users u ON v.user_id = u.id
        ORDER BY v.created_at DESC
    ";

    $vehicles = $pdo->query($query)->fetchAll();
    send_json(["vehicles" => $vehicles], 200);

} catch (PDOException $e) {
    send_json(["error" => "Database error: " . $e->getMessage()], 500);
}
