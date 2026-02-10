<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\WalletController;
use App\Http\Controllers\Api\TransactionController;
use App\Http\Controllers\Api\BudgetController;
use App\Http\Controllers\Api\ReminderController;
use App\Http\Controllers\Api\StatisticsController;
use App\Http\Controllers\Api\ExportController;
use App\Http\Controllers\Api\BackupController;
use App\Http\Controllers\Api\SuggestionController;
use App\Http\Controllers\Api\AdminController;

// Public routes
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::prefix('auth')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/user', [AuthController::class, 'user']);
    });

    // User Profile
    Route::prefix('user')->group(function () {
        Route::get('/profile', [AuthController::class, 'user']);
        Route::put('/profile', [AuthController::class, 'updateProfile']);
        Route::put('/password', [AuthController::class, 'changePassword']);
    });

    // Categories
    Route::apiResource('categories', CategoryController::class);

    // Wallets
    Route::prefix('wallets')->group(function () {
        Route::get('/total-balance', [WalletController::class, 'getTotalBalance']);
        Route::post('/transfer', [WalletController::class, 'transfer']);
    });
    Route::apiResource('wallets', WalletController::class);

    // Transactions
    Route::prefix('transactions')->group(function () {
        Route::get('/recent', [TransactionController::class, 'getRecent']);
    });
    Route::apiResource('transactions', TransactionController::class);

    // Budgets
    Route::prefix('budgets')->group(function () {
        Route::get('/warnings', [BudgetController::class, 'getWarnings']);
    });
    Route::apiResource('budgets', BudgetController::class);

    // Reminders
    Route::prefix('reminders')->group(function () {
        Route::get('/due', [ReminderController::class, 'getDue']);
        Route::post('/{reminder}/complete', [ReminderController::class, 'markComplete']);
    });
    Route::apiResource('reminders', ReminderController::class);

    // Statistics
    Route::prefix('statistics')->group(function () {
        Route::get('/summary', [StatisticsController::class, 'getSummary']);
        Route::get('/by-category', [StatisticsController::class, 'getByCategory']);
        Route::get('/by-period', [StatisticsController::class, 'getByPeriod']);
        Route::get('/top-expenses', [StatisticsController::class, 'getTopExpenseCategories']);
    });

    // Export
    Route::prefix('export')->group(function () {
        Route::get('/transactions/excel', [ExportController::class, 'exportExcel']);
        Route::get('/transactions/pdf', [ExportController::class, 'exportPdf']);
    });

    // Import
    Route::post('/import/transactions', [ExportController::class, 'importExcel']);

    // Backup & Restore
    Route::prefix('backup')->group(function () {
        Route::get('/export', [BackupController::class, 'exportData']);
        Route::post('/import', [BackupController::class, 'importData']);
    });

    // Smart Suggestions
    Route::get('/suggestions', [SuggestionController::class, 'getSuggestions']);

    // Admin Panel
    Route::middleware(\App\Http\Middleware\AdminMiddleware::class)->prefix('admin')->group(function () {
        Route::get('/dashboard', [AdminController::class, 'dashboard']);
        Route::get('/users', [AdminController::class, 'users']);
        Route::delete('/users/{user}', [AdminController::class, 'deleteUser']);
    });
});
