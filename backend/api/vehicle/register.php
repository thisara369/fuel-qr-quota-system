<?php
// backend/api/vehicle/register.php

require_once '../../config/api_helper.php';
require_once '../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(["error" => "Method not allowed"], 405);
}

$input = get_json_input();
$userId = (int)($input['user_id'] ?? 0);
$vehicleNumber = strtoupper(trim($input['vehicle_number'] ?? ''));
$chassisNumber = strtoupper(trim($input['chassis_number'] ?? ''));
$vehicleCategory = trim($input['vehicle_category'] ?? '');
$fuelType = trim($input['fuel_type'] ?? '');

if (empty($userId) || empty($vehicleNumber) || empty($chassisNumber) || empty($vehicleCategory) || empty($fuelType)) {
    send_json(["error" => "All fields (user_id, vehicle_number, chassis_number, vehicle_category, fuel_type) are required"], 400);
}

if (!in_array($fuelType, ['Petrol', 'Diesel'])) {
    send_json(["error" => "Invalid fuel type. Must be 'Petrol' or 'Diesel'"], 400);
}

try {
    // Check if user exists
    $stmt = $pdo->prepare("SELECT id FROM users WHERE id = ?");
    $stmt->execute([$userId]);
    if (!$stmt->fetch()) {
        send_json(["error" => "Invalid user ID"], 400);
    }

    // Check if category exists in quotas
    $stmt = $pdo->prepare("SELECT vehicle_category FROM quotas WHERE vehicle_category = ?");
    $stmt->execute([$vehicleCategory]);
    if (!$stmt->fetch()) {
        send_json(["error" => "Invalid vehicle category. Choose a pre-configured category"], 400);
    }

    // Check if duplicate vehicle number
    $stmt = $pdo->prepare("SELECT id FROM vehicles WHERE vehicle_number = ?");
    $stmt->execute([$vehicleNumber]);
    if ($stmt->fetch()) {
        send_json(["error" => "A vehicle with this registration number is already registered"], 409);
    }

    // Check if duplicate chassis number
    $stmt = $pdo->prepare("SELECT id FROM vehicles WHERE chassis_number = ?");
    $stmt->execute([$chassisNumber]);
    if ($stmt->fetch()) {
        send_json(["error" => "A vehicle with this chassis number is already registered"], 409);
    }

    // Generate unique QR token/vehicle token
    $qrCodeToken = 'FUELQR-' . bin2hex(random_bytes(8)) . '-' . time();

    // Insert vehicle
    $stmt = $pdo->prepare("INSERT INTO vehicles (user_id, vehicle_number, chassis_number, vehicle_category, fuel_type, qr_code_token) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute([$userId, $vehicleNumber, $chassisNumber, $vehicleCategory, $fuelType, $qrCodeToken]);

    $vehicleId = $pdo->lastInsertId();
    send_json([
        "message" => "Vehicle registered successfully",
        "vehicle" => [
            "id" => (int)$vehicleId,
            "vehicle_number" => $vehicleNumber,
            "chassis_number" => $chassisNumber,
            "vehicle_category" => $vehicleCategory,
            "fuel_type" => $fuelType,
            "qr_code_token" => $qrCodeToken
        ]
    ], 201);
} catch (PDOException $e) {
    send_json(["error" => "Database error: " . $e->getMessage()], 500);
}
