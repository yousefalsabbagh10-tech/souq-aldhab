<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    |
    | For local development we allow the frontend origin so the browser can
    | make requests to the API. Adjust these settings for production.
    |
    */

    'paths' => [
        'api/*',
        'sanctum/csrf-cookie',
    ],

    'allowed_methods' => ['*'],

    // Allow the Vite dev server origin used by the frontend during development
    'allowed_origins' => [
        'http://localhost:3002',
        'http://127.0.0.1:3002',
        'http://localhost:5173',
        env('FRONTEND_URL', ''),
    ],

    // Allow any local-network IP on ports 3002 / 5173 (mobile access during dev)
    'allowed_origins_patterns' => [
        '#^http://(10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}):(3002|5173)$#',
        '#^https://[a-z0-9-]+\.onrender\.com$#',
    ],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => true,
];
