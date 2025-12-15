<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BudgetController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DepartmentController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\PaymentMethodController;
use App\Http\Controllers\PayrollController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Protected routes (require authentication)
Route::middleware('auth:sanctum')->group(function () {
    // Auth routes
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::put('/me', [AuthController::class, 'updateProfile']);
    Route::put('/me/password', [AuthController::class, 'changePassword']);

    // Invoice routes
    Route::get('/invoices', [InvoiceController::class, 'index']);
    Route::post('/invoices', [InvoiceController::class, 'store']);
    Route::put('/invoices/{id}', [InvoiceController::class, 'update']);
    Route::delete('/invoices/{id}', [InvoiceController::class, 'destroy']);
    Route::post('/invoices/{id}/pay', [InvoiceController::class, 'markPaid']);
    Route::post('/invoices/{id}/students/{studentId}/toggle-paid', [InvoiceController::class, 'toggleStudentPaid']);

    // Payment method routes
    Route::get('/payment-methods', [PaymentMethodController::class, 'index']);
    Route::post('/payment-methods', [PaymentMethodController::class, 'store']);
    Route::delete('/payment-methods/{id}', [PaymentMethodController::class, 'destroy']);

    // User management routes (Admin only)
    Route::get('/users', [UserController::class, 'index']);
    Route::put('/users/{id}', [UserController::class, 'update']);
    Route::delete('/users/{id}', [UserController::class, 'destroy']);

    // Payroll routes (Admin/Accounting only)
    Route::get('/payroll', [PayrollController::class, 'index']);
    Route::get('/payroll/summary', [PayrollController::class, 'getSummary']);
    Route::post('/payroll/staff', [PayrollController::class, 'createStaff']);
    Route::put('/payroll/staff/{id}', [PayrollController::class, 'updateStaff']);
    Route::delete('/payroll/staff/{id}', [PayrollController::class, 'deleteStaff']);
    Route::post('/payroll/record', [PayrollController::class, 'savePayroll']);

    // Dashboard preferences (Server-side sessions - BONUS)
    Route::get('/dashboard/preferences', [DashboardController::class, 'getPreferences']);
    Route::post('/dashboard/preferences', [DashboardController::class, 'savePreferences']);
    Route::delete('/dashboard/preferences', [DashboardController::class, 'clearPreferences']);

    // Department routes
    Route::get('/departments', [DepartmentController::class, 'index']);
    Route::post('/departments', [DepartmentController::class, 'store']);
    Route::put('/departments/{id}', [DepartmentController::class, 'update']);
    Route::delete('/departments/{id}', [DepartmentController::class, 'destroy']);
    Route::get('/departments/{id}/users', [DepartmentController::class, 'getUsers']);
    Route::post('/departments/{id}/assign-user', [DepartmentController::class, 'assignUser']);

    // Budget routes (Income & Expenses)
    Route::get('/budget/incomes', [BudgetController::class, 'getIncomes']);
    Route::post('/budget/incomes', [BudgetController::class, 'createIncome']);
    Route::delete('/budget/incomes/{id}', [BudgetController::class, 'deleteIncome']);
    Route::get('/budget/expenses', [BudgetController::class, 'getExpenses']);
    Route::post('/budget/expenses', [BudgetController::class, 'createExpense']);
    Route::delete('/budget/expenses/{id}', [BudgetController::class, 'deleteExpense']);
});

