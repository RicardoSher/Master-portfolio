<?php
/**
 * Contact Form Handler – David K. Muchangi Portfolio
 * Sends email via PHP mail() and records submission to database.
 */

// ─── Security headers ───────────────────────────────────────────────
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');

// ─── Only accept POST requests ───────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo 'Method not allowed.';
    exit;
}

// ─── Sanitize & validate inputs ─────────────────────────────────────
function sanitize(string $input): string {
    return htmlspecialchars(strip_tags(trim($input)), ENT_QUOTES, 'UTF-8');
}

$fname   = sanitize($_POST['fname']   ?? '');
$lname   = sanitize($_POST['lname']   ?? '');
$email   = filter_var(trim($_POST['email'] ?? ''), FILTER_SANITIZE_EMAIL);
$contact = sanitize($_POST['contact'] ?? '');
$subject = sanitize($_POST['subject'] ?? '');
$message = sanitize($_POST['message'] ?? '');

// Required fields
if (empty($fname) || empty($lname) || empty($email) || empty($subject) || empty($message)) {
    http_response_code(400);
    echo 'Please fill in all required fields.';
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo 'Please provide a valid email address.';
    exit;
}

// Length guards
if (strlen($message) > 5000) {
    http_response_code(400);
    echo 'Message is too long (max 5000 characters).';
    exit;
}

// ─── Compose email ───────────────────────────────────────────────────
$to      = 'kiuradavis@gmail.com';
$cc      = 'kilbdynamicsltd@gmail.com';
$name    = $fname . ' ' . $lname;
$body    = "Name: {$name}\nEmail: {$email}\nPhone: {$contact}\n\nMessage:\n{$message}";

$headers  = "From: Portfolio Contact <noreply@davidmuchangi.com>\r\n";
$headers .= "Reply-To: {$email}\r\n";
$headers .= "Cc: {$cc}\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
$headers .= "X-Mailer: PHP/" . phpversion() . "\r\n";

$mail_sent = mail($to, "Portfolio: {$subject}", $body, $headers);

// ─── Optionally save to DB (requires database.php) ───────────────────
$db_saved = false;
if (file_exists(__DIR__ . '/database.php')) {
    try {
        require_once __DIR__ . '/database.php';
        // Assumes $pdo is a PDO instance defined in database.php
        if (isset($pdo) && $pdo instanceof PDO) {
            $stmt = $pdo->prepare(
                "INSERT INTO contacts (first_name, last_name, email, phone, subject, message, created_at)
                 VALUES (:fname, :lname, :email, :phone, :subject, :message, NOW())"
            );
            $stmt->execute([
                ':fname'   => $fname,
                ':lname'   => $lname,
                ':email'   => $email,
                ':phone'   => $contact,
                ':subject' => $subject,
                ':message' => $message,
            ]);
            $db_saved = true;
        }
    } catch (Exception $e) {
        // Log silently – don't expose DB errors to the client
        error_log('Contact form DB error: ' . $e->getMessage());
    }
}

// ─── Respond ─────────────────────────────────────────────────────────
if ($mail_sent || $db_saved) {
    http_response_code(200);
    echo 'OK';
} else {
    http_response_code(500);
    echo 'Could not send your message. Please try contacting directly at kiuradavis@gmail.com.';
}
