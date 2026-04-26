<?php
namespace App\Core;

class Controller {
    // Helper to load a view file (HTML)
    public function view($view, $data = []) {
        // Extract data array to variables (e.g. ['name' => 'Ali'] becomes $name = 'Ali')
        extract($data);

        // Path to the view file
        $viewPath = __DIR__ . '/../../views/' . $view . '.php';

        if (file_exists($viewPath)) {
            require_once $viewPath;
        } else {
            die("View file not found: $view");
        }
    }
}