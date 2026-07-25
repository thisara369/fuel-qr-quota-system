# Fuel QR Vehicle Registration & Quota Management System

A full-stack web application inspired by the National Fuel Pass system, designed to manage vehicle registrations, secure QR code generation, weekly fuel quotas, and real-time fuel dispensing at filling stations.

## 🛠️ Tech Stack

* **Frontend:** ReactJS (Vite), Tailwind CSS, React Router, Axios, html5-qrcode
* **Backend:** PHP (Vanilla REST API with PDO)
* **Database:** MySQL (Hosted via XAMPP)

---

## 🚀 Features

* **User Management:** Secure user registration, authentication, and role-based access control (`user`, `pumper`, `admin`).
* **Vehicle Registration & QR Generation:** Register vehicles (Bike, Car, Van, Bus, etc.) and automatically generate a unique, secure QR code token.
* **Real-time Quota Management:** Dynamic weekly fuel quota tracking (resetting weekly since Sunday 00:00:00) without heavy cron jobs.
* **Station Pumper Portal:** Scan or input vehicle QR tokens, verify remaining quotas, and log fuel transactions instantly.
* **Admin Dashboard:** Monitor system analytics, manage category-wise quota limits, and view complete transaction history logs.

---

## 📂 Project Directory Structure

```text
fuel-qr-quota-system/
├── backend/                  # PHP REST API & Database Config
│   ├── api/
│   │   ├── admin/          # Admin stats, quotas, transactions
│   │   ├── auth/           # Login & Register
│   │   ├── pumper/         # QR Scanning & Fuel dispensing
│   │   └── vehicle/        # Vehicle registration & dashboard
│   └── config/
│       └── db.php          # PDO Database connection
└── frontend/                 # ReactJS + Vite App
    ├── src/
    │   ├── components/     # Shared layout & protection components
    │   ├── context/        # Auth context management
    │   ├── pages/          # User, Pumper, and Admin views
    │   └── services/       # Axios API integration
    └── package.json
