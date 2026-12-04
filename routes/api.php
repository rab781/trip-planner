<?php

use App\Http\Controllers\Admin\DashboardController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\CityController;
use App\Http\Controllers\Api\ZoneController;
use App\Http\Controllers\Api\ItineraryController;
use App\Http\Controllers\Api\LodgingController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DestinationController;
use App\Http\Controllers\Api\TransportRateController;
use App\Http\Controllers\ChatController;

// public API routes

Route::get('/cities', [CityController::class, 'index']);
Route::get('/cities/{id}', [CityController::class, 'show']);
Route::get('/cities/{id}/zones', [ItineraryController::class, 'zones']);

Route::get('/zones',[ZoneController::class, 'index']);
Route::get('/zones/{id}', [ZoneController::class, 'show']);
Route::get('/zones/{id}/destination', [TransportRateController::class, 'destination']);

Route::get('/categories',[CategoryController::class, 'index']);
Route::get('/categories/{id}', [CategoryController::class, 'show']);

Route::get('/destinations', [DestinationController::class, 'index']);
Route::get('/destinations/{id}', [DestinationController::class, 'show']);

Route::get('/transport-rates', [TransportRateController::class, 'index']);

// Chatbot AI routes - public access with rate limiting
Route::middleware(['chatbot.rate'])->group(function () {
    Route::post('/chat', [ChatController::class, 'sendMessage']);
    Route::post('/chat/stream', [ChatController::class, 'sendMessageStream']);
});

// Protected API routes - require authentication

Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/itineraries', [ItineraryController::class, 'index']);
    Route::post('/itineraries', [ItineraryController::class, 'store']);
    Route::get('/itineraries/{id}', [ItineraryController::class, 'show']);
    Route::put('/itineraries/{id}', [ItineraryController::class, 'update']);
    Route::delete('/itineraries/{id}', [ItineraryController::class, 'destroy']);

    Route::put('/itineraries/{id}/reorder', [ItineraryController::class, 'reorder']);
    Route::put('/itineraries/{id}/sync-items', [ItineraryController::class, 'syncItems']);
    Route::delete('/itinerary-items/{id}', [ItineraryController::class, 'destroyItem']);

    Route::get('/itineraries/{id}/lodgings', [LodgingController::class, 'index']);
    Route::post('/itineraries/{id}/lodgings', [LodgingController::class, 'store']);
    Route::put('/itineraries/{id}/lodgings/{lodgingId}', [LodgingController::class, 'update']);
    Route::delete('/itineraries/{id}/lodgings/{lodgingId}', [LodgingController::class, 'destroy']);

    // AI-powered itinerary generation
    Route::middleware(['throttle:5,1'])->group(function () {
        Route::post('/itineraries/generate', [ItineraryController::class, 'generate']);
        Route::post('/itineraries/regenerate-day', [ItineraryController::class, 'regenerateDay']);
        Route::post('/itineraries/suggest-replacement', [ItineraryController::class, 'suggestReplacement']);
    });
});

// ========================================
// ADMIN API (Protected)
// ========================================

// Destinations, categories, zones and users are managed through the admin
// web pages (routes/web.php, /admin/*), whose controllers return Inertia
// pages rather than JSON, so only the stats endpoint is exposed here.
Route::prefix('admin')->middleware(['auth:sanctum', 'admin'])->group(function () {
    // Dashboard stats
    Route::get('/stats', [DashboardController::class, 'stats']);
});
