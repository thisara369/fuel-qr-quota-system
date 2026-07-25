<?php
// backend/api/auth/login.php

require_once '../../config/api_helper.php';
require_once '../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(["error" => "Method not allowed"], 405);
}

$input = get_json_input();
$nic = trim($input['nic'] ?? '');
$password = trim($input['password'] ?? '');

if (empty($nic) || empty($password)) {
    send_json(["error" => "NIC/Passport and password are required"], 400);
}

try {
    $stmt = $pdo->prepare("SELECT id, name, nic, mobile, role, password_hash FROM users WHERE nic = ?");
    $stmt->execute([$nic]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        send_json(["error" => "Invalid NIC/Passport or password"], 401);
    }

    send_json([
        "message" => "Login successful",
        "user" => [
            "id" => (int)$user['id'],
            "name" => $user['name'],
            "nic" => $user['nic'],
            "mobile" => $user['mobile'],
            "role" => $user['role']
        ]
    ], 200);
} catch (PDOException $e) {
    send_json(["error" => "Database error: " . $e->getMessage()], 500);
}
