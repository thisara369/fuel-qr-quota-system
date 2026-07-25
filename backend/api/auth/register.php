<?php
// backend/api/auth/register.php

require_once '../../config/api_helper.php';
require_once '../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(["error" => "Method not allowed"], 405);
}

$input = get_json_input();
$name = trim($input['name'] ?? '');
$nic = trim($input['nic'] ?? '');
$mobile = trim($input['mobile'] ?? '');
$password = trim($input['password'] ?? '');

if (empty($name) || empty($nic) || empty($mobile) || empty($password)) {
    send_json(["error" => "All fields (name, nic, mobile, password) are required"], 400);
}

try {
    // Check if NIC already registered
    $stmt = $pdo->prepare("SELECT id FROM users WHERE nic = ?");
    $stmt->execute([$nic]);
    if ($stmt->fetch()) {
        send_json(["error" => "An account with this NIC/Passport already exists"], 409);
    }

    // Hash password and insert
    $password_hash = password_hash($password, PASSWORD_BCRYPT);
    $stmt = $pdo->prepare("INSERT INTO users (name, nic, mobile, password_hash, role) VALUES (?, ?, ?, ?, 'user')");
    $stmt->execute([$name, $nic, $mobile, $password_hash]);

    $userId = $pdo->lastInsertId();
    send_json([
        "message" => "Registration successful",
        "user" => [
            "id" => (int)$userId,
            "name" => $name,
            "nic" => $nic,
            "mobile" => $mobile,
            "role" => "user"
        ]
    ], 201);
} catch (PDOException $e) {
    send_json(["error" => "Database error: " . $e->getMessage()], 500);
}
