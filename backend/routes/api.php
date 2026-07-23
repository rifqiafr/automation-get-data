<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\JobController;

// Group Route Autentikasi
Route::group(['prefix' => 'auth'], function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    
    // Harus login (membawa token)
    Route::group(['middleware' => 'auth:api'], function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::post('/refresh', [AuthController::class, 'refresh']);
    });
});

// Group Route Jobs (Harus login untuk request dan lihat history)
Route::group(['prefix' => 'jobs', 'middleware' => 'auth:api'], function () {
    Route::post('/', [JobController::class, 'submitJob']);
    Route::get('/history', [JobController::class, 'getHistory']);
});

// Endpoint Callback untuk Python (Tidak memakai auth:api agar Python mudah memanggilnya)
// Di production nyata, ini biasanya dilindungi dengan API Key rahasia.
Route::post('/internal/jobs/{id}/callback', [JobController::class, 'pythonCallback']);