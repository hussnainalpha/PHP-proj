<?php
namespace App\Core;

use App\Models\User;

trait ApiAuthTrait {

    private $currentUser; // Holds the user if authentication succeeds

    // This function checks the 'Authorization' header
    private function validateToken() {
        // 1. Get all headers
        $headers = getallheaders();
        $authHeader = null;

        // Different servers store headers in different places
        if (isset($headers['Authorization'])) {
            $authHeader = $headers['Authorization'];
        } elseif (isset($_SERVER['HTTP_AUTHORIZATION'])) {
            $authHeader = $_SERVER['HTTP_AUTHORIZATION'];
        }

        // 2. Check if header is missing
        if (!$authHeader) {
            $this->jsonResponse(["error" => "Authorization Header Missing"], 401);
        }

        // 3. Extract Token (Remove "Bearer " prefix)
        if (!preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
            $this->jsonResponse(["error" => "Invalid Token Format. Use: Bearer <token>"], 401);
        }

        $token = $matches[1];

        // 4. Find User in Database by Token
        $userModel = new User();
        $user = $userModel->findByApiToken($token);

        if (!$user) {
            $this->jsonResponse(["error" => "Invalid or Expired Token"], 401);
        }

        // 5. Auth Successful: Save user for the controller to use
        $this->currentUser = $user;
    }
}