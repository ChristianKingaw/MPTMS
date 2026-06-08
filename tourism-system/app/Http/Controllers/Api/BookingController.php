<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\BookingParticipant;
use App\Models\QrTicket;
use App\Models\TourPackage;
use App\Models\TourProgress;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BookingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $bookings = Booking::with(['tourPackage', 'participants.qrTicket'])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->paginate(20);

        return response()->json($bookings);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'tour_package_id' => 'required|exists:tour_packages,id',
            'tour_date' => 'required|date|after:today',
            'participants' => 'required|array|min:1',
            'participants.*.full_name' => 'required|string|max:150',
            'participants.*.age' => 'nullable|integer|min:1|max:120',
            'participants.*.id_type' => 'nullable|string|max:50',
            'participants.*.id_number' => 'nullable|string|max:100',
            'special_requests' => 'nullable|string',
        ]);

        $tourPackage = TourPackage::findOrFail($validated['tour_package_id']);

        if ($tourPackage->status !== 'active') {
            return response()->json(['message' => 'This tour package is not available.'], 422);
        }

        $participantCount = count($validated['participants']);
        if ($participantCount > $tourPackage->max_capacity) {
            return response()->json(['message' => 'Exceeds maximum capacity of ' . $tourPackage->max_capacity], 422);
        }

        $totalPrice = $tourPackage->price_per_person * $participantCount;

        $booking = DB::transaction(function () use ($validated, $tourPackage, $totalPrice, $participantCount) {
            $booking = Booking::create([
                'booking_ref' => Booking::generateBookingRef(),
                'user_id' => request()->user()->id,
                'tour_package_id' => $tourPackage->id,
                'tour_date' => $validated['tour_date'],
                'number_of_people' => $participantCount,
                'total_price' => $totalPrice,
                'special_requests' => $validated['special_requests'] ?? null,
            ]);

            foreach ($validated['participants'] as $participantData) {
                $participant = $booking->participants()->create([
                    'full_name' => $participantData['full_name'],
                    'age' => $participantData['age'] ?? null,
                    'id_type' => $participantData['id_type'] ?? null,
                    'id_number' => $participantData['id_number'] ?? null,
                ]);

                $qrToken = QrTicket::generateToken();
                QrTicket::create([
                    'participant_id' => $participant->id,
                    'booking_id' => $booking->id,
                    'qr_token' => $qrToken,
                    'qr_image_url' => null,
                    'expires_at' => $validated['tour_date'] . ' 23:59:59',
                ]);
            }

            return $booking;
        });

        $booking->load(['tourPackage', 'participants.qrTicket']);

        return response()->json([
            'message' => 'Booking created successfully',
            'booking' => $booking,
        ], 201);
    }

    public function show(Request $request, Booking $booking): JsonResponse
    {
        if ($booking->user_id !== $request->user()->id && !$request->user()->isAdmin()) {
            $guideAssignment = $booking->guideAssignment;
            if (!$guideAssignment || $guideAssignment->guide_id !== $request->user()->id) {
                return response()->json(['message' => 'Unauthorized'], 403);
            }
        }

        $booking->load([
            'tourPackage.spots',
            'participants.qrTicket',
            'guideAssignment.guide',
            'tourProgress.spot',
            'review',
        ]);

        return response()->json(['booking' => $booking]);
    }

    public function cancel(Request $request, Booking $booking): JsonResponse
    {
        if ($booking->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        if (!in_array($booking->status, ['pending', 'confirmed'])) {
            return response()->json(['message' => 'Only pending or confirmed bookings can be cancelled.'], 422);
        }

        $booking->update(['status' => 'cancelled']);

        return response()->json([
            'message' => 'Booking cancelled',
            'booking' => $booking,
        ]);
    }

    public function generateQr(Request $request, Booking $booking): JsonResponse
    {
        if ($booking->user_id !== $request->user()->id && !$request->user()->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $booking->load('participants.qrTicket');

        $tickets = $booking->participants->map(function ($participant) {
            return [
                'participant_name' => $participant->full_name,
                'qr_token' => $participant->qrTicket->qr_token,
                'qr_image_url' => $participant->qrTicket->qr_image_url,
                'booking_ref' => $participant->qrTicket->booking->booking_ref,
            ];
        });

        return response()->json([
            'booking_ref' => $booking->booking_ref,
            'tickets' => $tickets,
        ]);
    }
}