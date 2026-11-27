<?php
/**
 * Database Connection – David K. Muchangi Portfolio
 *
 * Uses PDO for secure, modern database access.
 * Configure credentials via environment variables or a .env file
 * before deploying to production — never hard-code credentials.
 */

// ─── Load environment variables if .env exists ──────────────────────
$env_file = __DIR__ . '/.env';
if (file_exists($env_file)) {
    foreach (file($env_file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        if (strpos(trim($line), '#') === 0) continue;
        [$key, $val] = explode('=', $line, 2);
        $_ENV[trim($key)] = trim($val);
    }
}

// ─── Database credentials (fall back to defaults for local dev) ──────
$db_host = $_ENV['DB_HOST']     ?? 'localhost';
$db_name = $_ENV['DB_NAME']     ?? 'clients';
$db_user = $_ENV['DB_USER']     ?? 'root';
$db_pass = $_ENV['DB_PASS']     ?? '';
$db_port = $_ENV['DB_PORT']     ?? '3306';
$db_char = 'utf8mb4';

// ─── PDO connection ──────────────────────────────────────────────────
$dsn = "mysql:host={$db_host};port={$db_port};dbname={$db_name};charset={$db_char}";

$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $db_user, $db_pass, $options);
} catch (PDOException $e) {
    // Log the actual error server-side; never expose to client
    error_log('DB Connection failed: ' . $e->getMessage());
    // $pdo remains unset — callers should check isset($pdo)
}
