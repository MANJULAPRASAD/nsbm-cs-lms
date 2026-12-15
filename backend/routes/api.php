<?php

use App\Http\Controllers\Api\AnnouncementController;
use App\Http\Controllers\Api\AssignmentController;
use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DiscussionController;
use App\Http\Controllers\Api\GradebookController;
use App\Http\Controllers\Api\ModuleController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\QuizController;
use App\Http\Controllers\Api\TimetableController;
use App\Http\Controllers\Api\WeekMaterialController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Modules & Workspace
    Route::get('/modules', [ModuleController::class, 'index']);
    Route::get('/modules/{id}', [ModuleController::class, 'show']);

    // Weeks & Study Materials
    Route::post('/modules/{moduleId}/weeks', [WeekMaterialController::class, 'storeWeek']);
    Route::post('/weeks/{weekId}/materials', [WeekMaterialController::class, 'storeMaterial']);
    Route::delete('/materials/{materialId}', [WeekMaterialController::class, 'destroyMaterial']);

    // Assignments, Submissions & Grading
    Route::post('/modules/{moduleId}/assignments', [AssignmentController::class, 'store']);
    Route::post('/assignments/{assignmentId}/submit', [AssignmentController::class, 'submit']);
    Route::patch('/submissions/{submissionId}/grade', [AssignmentController::class, 'grade']);

    // Announcements
    Route::get('/announcements', [AnnouncementController::class, 'index']);
    Route::post('/announcements', [AnnouncementController::class, 'store']);

    // Student Gradebook & Upcoming Deadlines
    Route::get('/gradebook', [GradebookController::class, 'index']);

    // Module Discussion Forum
    Route::post('/modules/{module}/discussions', [DiscussionController::class, 'store']);
    Route::post('/discussions/{discussion}/replies', [DiscussionController::class, 'reply']);
    Route::patch('/discussions/{discussion}/status', [DiscussionController::class, 'toggleStatus']);

    // Module Quizzes
    Route::post('/modules/{module}/quizzes', [QuizController::class, 'store']);
    Route::post('/quizzes/{quiz}/attempt', [QuizController::class, 'attempt']);

    // Timetable & Lab Schedule
    Route::get('/timetable', [TimetableController::class, 'index']);
    Route::post('/timetable', [TimetableController::class, 'store']);
    Route::delete('/timetable/{timetable}', [TimetableController::class, 'destroy']);

    // Attendance Logging & Tracking
    Route::get('/attendance', [AttendanceController::class, 'index']);
    Route::post('/attendance', [AttendanceController::class, 'store']);

    // Student & User Profile
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::post('/profile', [ProfileController::class, 'update']);
    Route::put('/profile/password', [ProfileController::class, 'updatePassword']);
});