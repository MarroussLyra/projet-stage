<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\DeliverableController;
use App\Http\Controllers\Api\MeetingController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\BriefController;

// Auth publique
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);

// Routes protégées
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/users-clients', function() {
    return response()->json(
        \App\Models\User::where('role', 'client')->get()
    );
});

    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me',      [AuthController::class, 'me']);

    // Projets
    Route::apiResource('projects', ProjectController::class);

    // Brief d'un projet
    Route::get( 'projects/{project}/brief',   [BriefController::class, 'show']);
    Route::post('projects/{project}/brief',   [BriefController::class, 'store']);
    Route::put( 'projects/{project}/brief',   [BriefController::class, 'update']);

    // Tâches
    Route::apiResource('projects.tasks', TaskController::class)->shallow();

    // Livrables
    Route::apiResource('projects.deliverables', DeliverableController::class)->shallow();
    Route::post('deliverables/{deliverable}/validate', [DeliverableController::class, 'validate']);
    Route::post('deliverables/{deliverable}/reject',   [DeliverableController::class, 'reject']);

    // Réunions
    Route::apiResource('projects.meetings', MeetingController::class)->shallow();

    // Messages
    Route::get( 'projects/{project}/messages', [MessageController::class, 'index']);
    Route::post('projects/{project}/messages', [MessageController::class, 'store']);
});