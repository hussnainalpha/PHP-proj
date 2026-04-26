<?php
namespace App\Core;

class Router {
    private $routes = [];

    // Add support for all HTTP methods
    public function get($path, $callback) { $this->routes['GET'][$path] = $callback; }
    public function post($path, $callback) { $this->routes['POST'][$path] = $callback; }
    public function put($path, $callback) { $this->routes['PUT'][$path] = $callback; }
    public function delete($path, $callback) { $this->routes['DELETE'][$path] = $callback; }

    public function resolve() {
        $path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/';
        $method = $_SERVER['REQUEST_METHOD'];

        $callback = $this->routes[$method][$path] ?? false;

        if ($callback === false) {
            // Return JSON error for APIs
            header("Content-Type: application/json");
            http_response_code(404);
            echo json_encode(["error" => "Route not found"]);
            exit;
        }

        // Execute Controller Method
        call_user_func($callback);
    }
}