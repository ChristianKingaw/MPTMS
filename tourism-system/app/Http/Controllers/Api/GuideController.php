<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\GuideAssignment;
use App\Models\QrTicket;
use App\Models\TourProgress;
use App\Models\User;
use App\Services\SemaphoreService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class GuideController extends Controller
{
    public function __construct(private SemaphoreService $semaphore) {}
    public function assignGuide(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'booking_id' => 'required|exists:bookings,id',
            'guide_id' => 'required|exists:users,id',
            'notes' => 'nullable|string',
        ]);

        $guide = User::where('id', $validated['guide_id'])
            ->where('role', 'guide')
            ->first();

        if (!$guide) {
            return response()->json(['message' => 'Selected user is not a guide.'], 422);
        }

        $booking = Booking::findOrFail($validated['booking_id']);

        if (GuideAssignment::where('booking_id', $booking->id)->exists()) {
            return response()->json(['message' => 'A guide is already assigned to this booking.'], 422);
        }

        $assignment = GuideAssignment::create([
            'booking_id' => $booking->id,
            'guide_id' => $guide->id,
            'status' => 'assigned',
            'notes' => $validated['notes'] ?? null,
        ]);

        $booking->update(['status' => 'confirmed']);

        return response()->json([
            'message' => 'Guide assigned successfully',
            'assignment' => $assignment->load(['guide', 'booking']),
        ], 201);
    }

    public function myBookings(Request $request): JsonResponse
    {
        $guideId = $request->user()->id;

        $assignments = GuideAssignment::with([
                'booking.tourPackage.spots',
                'booking.participants.qrTicket',
                'booking.tourProgress.spot',
            ])
            ->where('guide_id', $guideId)
            ->whereIn('status', ['assigned', 'accepted'])
            ->latest()
            ->paginate(20);

        return response()->json($assignments);
    }

    public function assignedTourists(Request $request, Booking $booking): JsonResponse
    {
        $assignment = GuideAssignment::where('booking_id', $booking->id)
            ->where('guide_id', $request->user()->id)
            ->first();

        if (!$assignment) {
            return response()->json(['message' => 'You are not assigned to this booking.'], 403);
        }

        $participants = $booking->participants()->with('qrTicket')->get();

        return response()->json([
            'booking_ref' => $booking->booking_ref,
            'tour_date' => $booking->tour_date,
            'participants' => $participants->map(fn($p) => [
                'id' => $p->id,
                'full_name' => $p->full_name,
                'age' => $p->age,
                'is_checked_in' => $p->qrTicket?->is_scanned ?? false,
                'checked_in_at' => $p->qrTicket?->scanned_at,
            ]),
        ]);
    }

    public function scanQr(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'qr_token' => 'required|string|max:64',
        ]);

        $qrTicket = QrTicket::where('qr_token', $validated['qr_token'])->first();

        if (!$qrTicket) {
            return response()->json(['message' => 'Invalid QR code.'], 404);
        }

        if ($qrTicket->is_scanned) {
            return response()->json(['message' => 'Ticket already scanned.'], 422);
        }

        if (now()->gt($qrTicket->expires_at)) {
            return response()->json(['message' => 'Ticket has expired.'], 422);
        }

        $booking = $qrTicket->booking;

        $assignment = GuideAssignment::where('booking_id', $booking->id)
            ->where('guide_id', $request->user()->id)
            ->first();

        if (!$assignment) {
            return response()->json(['message' => 'You are not assigned to this booking.'], 403);
        }

        $qrTicket->update([
            'is_scanned' => true,
            'scanned_at' => now(),
            'scanned_by' => $request->user()->id,
        ]);

        if ($assignment->status === 'assigned') {
            $assignment->update(['status' => 'accepted']);
        }

        return response()->json([
            'message' => 'Ticket scanned successfully',
            'participant' => $qrTicket->participant->full_name,
            'booking_ref' => $booking->booking_ref,
        ]);
    }

    public function updateTourProgress(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'booking_id' => 'required|exists:bookings,id',
            'spot_id' => 'required|exists:tourist_spots,id',
            'status' => 'required|in:in_progress,visited,skipped',
        ]);

        $assignment = GuideAssignment::where('booking_id', $validated['booking_id'])
            ->where('guide_id', $request->user()->id)
            ->first();

        if (!$assignment) {
            return response()->json(['message' => 'You are not assigned to this booking.'], 403);
        }

        $progress = TourProgress::firstOrNew([
            'booking_id' => $validated['booking_id'],
            'spot_id' => $validated['spot_id'],
        ]);

        if ($validated['status'] === 'in_progress' && $progress->started_at === null) {
            $progress->started_at = now();
        }

        if (in_array($validated['status'], ['visited', 'skipped'])) {
            $progress->completed_at = now();
        }

        $progress->status = $validated['status'];
        $progress->updated_by = $request->user()->id;
        $progress->save();

        $booking = Booking::find($validated['booking_id']);
        if ($booking->status === 'confirmed' && $validated['status'] === 'in_progress') {
            $booking->update(['status' => 'in_progress']);
        }

        $totalSpots = $booking->tourPackage->spots()->count();
        $completedSpots = TourProgress::where('booking_id', $booking->id)
            ->whereIn('status', ['visited', 'skipped'])
            ->count();

        if ($totalSpots === $completedSpots) {
            $booking->update(['status' => 'completed']);
            $assignment->update(['status' => 'completed']);

            if ($booking->user->phone) {
                $this->semaphore->sendTourCompleted(
                    $booking->user->phone,
                    $booking->booking_ref,
                    $booking->tourPackage->title
                );
            }
        }

        return response()->json([
            'message' => 'Tour progress updated',
            'progress' => $progress->load('spot'),
        ]);
    }
}