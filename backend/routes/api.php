<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\AiController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\GrievanceController;
use App\Http\Controllers\NoticeController;
use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\OrganizationSettingsController;
use App\Http\Controllers\PayrollController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\TrainingController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\WorkflowController;

Route::group(['prefix' => 'auth'], function () {
    Route::post('login', [AuthController::class, 'login']);
    Route::post('logout', [AuthController::class, 'logout'])->middleware('auth:api');
    Route::post('refresh', [AuthController::class, 'refresh'])->middleware('auth:api');
    Route::get('me', [AuthController::class, 'me'])->middleware('auth:api');
});

Route::middleware('auth:api')->group(function () {
    Route::get('organizations', [OrganizationController::class, 'index']);
    Route::post('organizations', [OrganizationController::class, 'store']);
    Route::get('organizations/{organization}', [OrganizationController::class, 'show']);
    Route::put('organizations/{organization}', [OrganizationController::class, 'update'])->middleware('permission:manage organization');
    Route::put('organization/settings', [OrganizationSettingsController::class, 'update'])->middleware('permission:manage organization');

    Route::get('users', [UserController::class, 'index']);
    Route::post('users', [UserController::class, 'store'])->middleware('permission:manage users');
    Route::delete('users/{user}', [UserController::class, 'destroy'])->middleware('permission:manage users');

    Route::get('attendance', [AttendanceController::class, 'index']);
    Route::post('attendance/policy', [AttendanceController::class, 'updatePolicy'])->middleware('permission:manage attendance');
    Route::post('attendance/clock-in', [AttendanceController::class, 'clockIn']);
    Route::post('attendance/clock-out', [AttendanceController::class, 'clockOut']);

    Route::get('workflows', [WorkflowController::class, 'index']);
    Route::post('workflows', [WorkflowController::class, 'store'])->middleware('permission:manage hiring');
    Route::put('workflows/{workflow}', [WorkflowController::class, 'update'])->middleware('permission:manage hiring');

    Route::get('notices', [NoticeController::class, 'index']);
    Route::post('notices', [NoticeController::class, 'store'])->middleware('permission:manage notices');
    Route::delete('notices/{notice}', [NoticeController::class, 'destroy'])->middleware('permission:manage notices');

    Route::get('grievances', [GrievanceController::class, 'index']);
    Route::post('grievances', [GrievanceController::class, 'store']);

    Route::get('payrolls', [PayrollController::class, 'index']);
    Route::post('payrolls', [PayrollController::class, 'store'])->middleware('permission:manage payroll');
    Route::put('payrolls/{payroll}/status', [PayrollController::class, 'updateStatus'])->middleware('permission:manage payroll');

    Route::get('training-courses', [TrainingController::class, 'index']);
    Route::post('training-courses', [TrainingController::class, 'store'])->middleware('permission:manage training');
    Route::get('training-enrollments', [TrainingController::class, 'myEnrollments']);
    Route::post('training-courses/{course}/enroll', [TrainingController::class, 'enroll']);
    Route::put('training-enrollments/{enrollment}/progress', [TrainingController::class, 'updateProgress']);

    Route::get('chat/channels', [ChatController::class, 'getChannels']);
    Route::get('chat/channels/{channel}/messages', [ChatController::class, 'getMessages']);
    Route::post('chat/channels/{channel}/messages', [ChatController::class, 'sendMessage']);

    Route::get('projects', [ProjectController::class, 'index']);
    Route::post('projects', [ProjectController::class, 'store'])->middleware('permission:submit proposals|manage projects');
    Route::put('projects/{project}', [ProjectController::class, 'update'])->middleware('permission:manage projects');

    Route::post('ai/analyze-interview', [AiController::class, 'analyzeInterview']);

    Route::get('reports/dashboard', [ReportController::class, 'getDashboardStats']);
});
