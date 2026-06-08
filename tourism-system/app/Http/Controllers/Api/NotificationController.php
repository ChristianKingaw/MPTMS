<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\UserNotification;
use App\Services\SemaphoreService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function __construct(private SemaphoreService $semaphore) {}

    public function send(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'user_id' => 'nullable|exists:users,id',
            'type' => 'required|in:booking_confirmed,guide_assigned,tour_reminder,tour_started,tour_completed,promo,system',
            'title' => 'required|string|max:200',
            'body' => 'nullable|string',
            'metadata' => 'nullable|array',
            'send_push' => 'boolean',
            'send_sms' => 'boolean',
        ]);

        $userIds = [];
        if ($validated['user_id']) {
            $userIds[] = $validated['user_id'];
        } else {
            $roleFilter = $request->input('role');
            $query = User::where('is_active', true);
            if ($roleFilter) {
                $query->where('role', $roleFilter);
            }
            $userIds = $query->pluck('id')->toArray();
        }

        $users = User::whereIn('id', $userIds)->get();

        $notifications = [];
        foreach ($users as $user) {
            $notifications[] = UserNotification::create([
                'user_id' => $user->id,
                'type' => $validated['type'],
                'title' => $validated['title'],
                'body' => $validated['body'] ?? null,
                'metadata' => $validated['metadata'] ?? null,
            ]);
        }

        if (!empty($validated['send_push'])) {
            $this->sendPushNotifications($userIds, $validated['title'], $validated['body'] ?? '');
        }

        if (!empty($validated['send_sms'])) {
            foreach ($users as $user) {
                if ($user->phone) {
                    $this->semaphore->sendSms($user->phone, $validated['title']);
                }
            }
        }

        return response()->json([
            'message' => 'Notification sent to ' . count($userIds) . ' user(s)',
            'count' => count($notifications),
        ]);
    }

    public function myNotifications(Request $request): JsonResponse
    {
        $notifications = UserNotification::where('user_id', $request->user()->id)
            ->latest()
            ->paginate(50);

        return response()->json($notifications);
    }

    public function markRead(Request $request, UserNotification $notification): JsonResponse
    {
        if ($notification->user_id !== $request->user()->id && !$request->user()->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $notification->update([
            'is_read' => true,
            'read_at' => now(),
        ]);

        return response()->json(['message' => 'Marked as read']);
    }

    public function markAllRead(Request $request): JsonResponse
    {
        UserNotification::where('user_id', $request->user()->id)
            ->where('is_read', false)
            ->update([
                'is_read' => true,
                'read_at' => now(),
            ]);

        return response()->json(['message' => 'All notifications marked as read']);
    }

    public function unreadCount(Request $request): JsonResponse
    {
        $count = UserNotification::where('user_id', $request->user()->id)
            ->where('is_read', false)
            ->count();

        return response()->json(['unread_count' => $count]);
    }

    private function sendPushNotifications(array $userIds, string $title, string $body): void
    {
        $tokens = User::whereIn('id', $userIds)
            ->whereNotNull('fcm_token')
            ->pluck('fcm_token')
            ->toArray();

        if (empty($tokens)) {
            return;
        }

        // FCM HTTP v1 API call would go here
        // For now this is a placeholder — integrate with a Firebase notification package
        \Illuminate\Support\Facades\Log::info('Push notification queued', [
            'tokens' => count($tokens),
            'title' => $title,
            'body' => $body,
        ]);
    }
}