<?php
$uri = $_SERVER['REQUEST_URI'];
$path = parse_url($uri, PHP_URL_PATH);
$file = __DIR__ . '/dist' . $path;
if ($path !== '/' && file_exists($file) && !is_dir($file)) {
    return false;
}
readfile(__DIR__ . '/dist/index.html');
