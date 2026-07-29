<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PersonController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\ShopController;
use App\Http\Controllers\Api\AlertController;
use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\OCRController;
use App\Http\Controllers\Api\OCRScanController;
use App\Http\Controllers\Api\PoliceStationController;
use App\Http\Controllers\Api\StolenItemController;

// ─── Public Routes ─────────────────────────────────────────────
Route::prefix('auth')->group(function () {
    Route::post('login',    [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('register', [AuthController::class, 'register'])->middleware('throttle:3,60');
});

Route::get('login', function () {
    return response()->json(['message' => 'Unauthenticated.'], 401);
})->name('login');

Route::get('health', function () {
    return response()->json(['status' => 'ok']);
});

// ─── Protected Routes ──────────────────────────────────────────
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('auth/me',      [AuthController::class, 'me']);
    
    // User Profile
    Route::put('user/profile', [AuthController::class, 'updateProfile']);
    Route::put('user/password', [AuthController::class, 'updatePassword']);

    // Dashboard
    Route::get('dashboard/stats',         [DashboardController::class, 'stats']);
    Route::get('dashboard/high-risk',     [DashboardController::class, 'highRisk']);
    Route::get('dashboard/recent-alerts', [DashboardController::class, 'recentAlerts']);
    Route::get('dashboard/trends',        [DashboardController::class, 'trends']);

    // Shops
    Route::apiResource('shops', ShopController::class);
    Route::get('shops/{shop}/statistics', [ShopController::class, 'statistics']);
    Route::get('shops/{shop}/trust-score',[ShopController::class, 'trustScore']);

    // Persons
    Route::get('persons/search',          [PersonController::class, 'search']);
    Route::apiResource('persons', PersonController::class);
    Route::get('persons/{person}/timeline',   [PersonController::class, 'timeline']);

    // Reports
    Route::apiResource('reports', ReportController::class);
    Route::put('reports/{report}/status',    [ReportController::class, 'updateStatus']);

    // Alerts
    Route::get('alerts/live',          [AlertController::class, 'live']);
    Route::apiResource('alerts', AlertController::class)->only(['index', 'show']);
    Route::put('alerts/{alert}/resolve', [AlertController::class, 'resolve']);

    // OCR (proxies to Python FastAPI service)
    Route::prefix('ocr')->group(function () {
        Route::post('id-card/field-scan', [OCRController::class, 'fieldScan']);
        Route::post('id-card',  [OCRController::class, 'idCard']);
        Route::post('invoice',  [OCRController::class, 'invoice']);
        Route::post('gold',     [OCRController::class, 'gold']);
        Route::post('passport', [OCRController::class, 'passport']);
    });

    // Stolen Items
    Route::apiResource('stolen-items', StolenItemController::class);

    // Notifications
    Route::apiResource('notifications', NotificationController::class)->only(['index', 'show']);
    Route::put('notifications/{notification}/read', [NotificationController::class, 'markRead']);

    // OCR scan history
    Route::apiResource('ocr-scans', OCRScanController::class)->only(['index', 'show']);

    // Supervisor-only resources
    Route::middleware('role:supervisor')->group(function () {
        Route::apiResource('police-stations', PoliceStationController::class);
        Route::apiResource('audit-logs', AuditLogController::class)->only(['index', 'show']);
    });

    // Investigations (admin + police only)
    Route::middleware('role:police|supervisor')->group(function () {
        Route::apiResource('investigations', \App\Http\Controllers\Api\InvestigationController::class);
        Route::post('investigations/{investigation}/reports', [\App\Http\Controllers\Api\InvestigationController::class, 'attachReport']);
        Route::post('investigations/{investigation}/persons', [\App\Http\Controllers\Api\InvestigationController::class, 'attachPerson']);
    });

    // Watchlists & Blacklists (supervisor only)
    Route::middleware('role:supervisor')->group(function () {
        Route::apiResource('watchlists', \App\Http\Controllers\Api\WatchlistController::class);
        Route::apiResource('blacklists', \App\Http\Controllers\Api\BlacklistController::class);
        Route::get('logs', [\App\Http\Controllers\Api\ActivityLogController::class, 'index']);
    });

});
