<?php

use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\GuideController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\PaymentController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// PayMongo webhook (public, validated by signature)
Route::post('/payment/webhook', [PaymentController::class, 'webhook']);

// Authenticated routes (any role)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/profile', [AuthController::class, 'profile']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);

    // Notifications (all roles)
    Route::get('/notifications', [NotificationController::class, 'myNotifications']);
    Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount']);
    Route::patch('/notifications/{notification}/read', [NotificationController::class, 'markRead']);
    Route::patch('/notifications/read-all', [NotificationController::class, 'markAllRead']);

    // Media uploads (all roles)
    Route::post('/media/upload/profile-photo', [MediaController::class, 'uploadProfilePhoto']);
    Route::delete('/media/delete', [MediaController::class, 'delete']);
});

// Tourist routes
Route::middleware(['auth:sanctum', 'role:tourist'])->prefix('tourist')->group(function () {
    Route::get('/spots', function () {
        return \App\Models\TouristSpot::where('is_active', true)->paginate(20);
    });

    Route::get('/tour-packages', function () {
        return \App\Models\TourPackage::with('spots')
            ->where('status', 'active')
            ->paginate(20);
    });

    Route::get('/tour-packages/{tourPackage}', function (\App\Models\TourPackage $tourPackage) {
        return $tourPackage->load('spots');
    });

    // Bookings
    Route::get('/bookings', [BookingController::class, 'index']);
    Route::post('/bookings', [BookingController::class, 'store']);
    Route::get('/bookings/{booking}', [BookingController::class, 'show']);
    Route::delete('/bookings/{booking}', [BookingController::class, 'cancel']);
    Route::get('/bookings/{booking}/qr', [BookingController::class, 'generateQr']);

    // Payments
    Route::post('/payment/checkout', [PaymentController::class, 'checkout']);
    Route::post('/payment/attach', [PaymentController::class, 'attachPayment']);
});

// Guide routes
Route::middleware(['auth:sanctum', 'role:guide'])->prefix('guide')->group(function () {
    Route::get('/bookings', [GuideController::class, 'myBookings']);
    Route::get('/bookings/{booking}/tourists', [GuideController::class, 'assignedTourists']);
    Route::post('/scan-qr', [GuideController::class, 'scanQr']);
    Route::put('/tour-progress', [GuideController::class, 'updateTourProgress']);
});

// Admin routes
Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {
    // Tourist Spots CRUD
    Route::apiResource('/spots', \App\Http\Controllers\Api\Admin\SpotController::class)->except(['create', 'edit']);

    // Tour Packages CRUD
    Route::apiResource('/tour-packages', \App\Http\Controllers\Api\Admin\TourPackageController::class)->except(['create', 'edit']);

    // Media
    Route::post('/media/upload/spot-image', [MediaController::class, 'uploadSpotImage']);
    Route::post('/media/upload/spot-images', [MediaController::class, 'uploadMultipleSpots']);

    // Guide management
    Route::get('/guides', function () {
        return \App\Models\User::where('role', 'guide')->withCount([
            'guideAssignments as active_tours' => fn($q) => $q->whereIn('status', ['assigned', 'accepted']),
        ])->paginate(20);
    });

    // All bookings
    Route::get('/bookings', function () {
        return \App\Models\Booking::with(['user', 'tourPackage', 'guideAssignment.guide'])
            ->latest()
            ->paginate(20);
    });

    Route::get('/bookings/{booking}', [BookingController::class, 'show']);

    // Guide assignment
    Route::post('/assign-guide', [GuideController::class, 'assignGuide']);

    // Notifications
    Route::post('/send-notification', [NotificationController::class, 'send']);

    // Analytics
    Route::get('/analytics', [AnalyticsController::class, 'dashboard']);

    // Users management
    Route::apiResource('/users', \App\Http\Controllers\Api\Admin\UserController::class)->only(['index', 'show', 'update']);
});