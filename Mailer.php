<?php
namespace App\Core;

// 1. Manually Load PHPMailer Files (No Composer)
require_once __DIR__ . '/PHPMailer/Exception.php';
require_once __DIR__ . '/PHPMailer/PHPMailer.php';
require_once __DIR__ . '/PHPMailer/SMTP.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

class Mailer {
    // MAILTRAP CREDENTIALS
    private $host = 'sandbox.smtp.mailtrap.io';
    private $username = 'c4ec279aacc609'; // Update this
    private $password = '5698fc1066386a'; // Update this
    private $port = 2525;

    public function send($toEmail, $subject, $body) {
        $mail = new PHPMailer(true);

        try {
            // Server settings
            $mail->isSMTP();
            $mail->Host       = $this->host;
            $mail->SMTPAuth   = true;
            $mail->Username   = $this->username;
            $mail->Password   = $this->password;
            $mail->Port       = $this->port;

            // Recipients
            $mail->setFrom('no-reply@taskmanager.com', 'Task Manager');
            $mail->addAddress($toEmail);

            // Content
            $mail->isHTML(true);
            $mail->Subject = $subject;
            $mail->Body    = $body;

            $mail->send();
            return true;
        } catch (Exception $e) {
            // Log error if needed: error_log($mail->ErrorInfo);
            return false;
        }
    }
}