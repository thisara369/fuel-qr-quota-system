<?php
// backend/api/admin/quotas.php

require_once '../../config/api_helper.php';
require_once '../../config/db.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    try {
        $quotas = $pdo->query("SELECT id, vehicle_category, weekly_limit_liters FROM quotas ORDER BY weekly_limit_liters ASC")->fetchAll();
        send_json(["quotas" => $quotas], 200);
    } catch (PDOException $e) {
        send_json(["error" => "Database error: " . $e->getMessage()], 500);
    }
} elseif ($method === 'POST' || $method === 'PUT') {
    $input = get_json_input();
    $category = trim($input['vehicle_category'] ?? '');
    $limit = (float)($input['weekly_limit_liters'] ?? 0);

    if (empty($category) || $limit <= 0) {
        send_json(["error" => "Vehicle category and a valid limit greater than 0 are required"], 400);
    }

    try {
        // Check if category exists
        $stmt = $pdo->prepare("SELECT id FROM quotas WHERE vehicle_category = ?");
        $stmt->execute([$category]);
        if (!$stmt->fetch()) {
            send_json(["error" => "Vehicle category not found"], 404);
        }

        // Update limit
        $stmt = $pdo->prepare("UPDATE quotas SET weekly_limit_liters = ? WHERE vehicle_category = ?");
        $stmt->execute([$limit, $category]);

        send_json([
            "message" => "Quota limit updated successfully",
            "quota" => [
                "vehicle_category" => $category,
                "weekly_limit_liters" => $limit
            ]
        ], 200);
    } catch (PDOException $e) {
        send_json(["error" => "Database error: " . $e->getMessage()], 500);
    }
} else {
    send_json(["error" => "Method not allowed"], 405);
}
