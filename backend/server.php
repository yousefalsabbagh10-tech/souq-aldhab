<?php

/**
 * Laravel development server router.
 *
 * This file is used by `php artisan serve` when base_path('server.php') exists.
 * It allows the PHP built-in server to serve static assets from the public directory.
 */

$uri = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));

$publicPath = __DIR__ . '/public';

if ($uri !== '/' && file_exists($publicPath . $uri)) {
    return false;
}

require_once $publicPath . '/index.php';
