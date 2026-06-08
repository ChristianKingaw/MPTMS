<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Services\PayMongoService;
use App\Services\SemaphoreService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class PaymentController extends Controller
{
    public function __construct(
        private PayMongoService $paymongo,
        private SemaphoreService $semaphore,
    ) {}

    public function checkout(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'booking_id' => 'required|exists:bookings,id',
            'payment_method' => 'required|in:gcash,card,paymaya',
        ]);

        $booking = Booking::with('tourPackage', 'user')->findOrFail($validated['booking_id']);

        if ($booking->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        if ($booking->payment_status === 'paid') {
            return response()->json(['message' => 'Booking already paid'], 422);
        }

        try {
            if ($validated['payment_method'] === 'gcash') {
                $source = $this->paymongo->createGcashSource(
                    (float) $booking->total_price,
                    'Booking ' . $booking->booking_ref . ' - ' . $booking->tourPackage->title
                );

                return response()->json([
                    'message' => 'GCash checkout created',
                    'redirect_url' => $source['attributes']['redirect']['checkout_url'],
                    'source_id' => $source['id'],
                ]);
            }

            // Card / PayMaya via PaymentIntent
            $intent = $this->paymongo->createPaymentIntent(
                (float) $booking->total_price,
                'Booking ' . $booking->booking_ref,
                [
                    'booking_id' => (string) $booking->id,
                    'booking_ref' => $booking->booking_ref,
                ]
            );

            return response()->json([
                'message' => 'Payment intent created',
                'client_key' => $intent['attributes']['client_key'],
                'payment_intent_id' => $intent['id'],
                'amount' => $booking->total_price,
                'currency' => 'PHP',
            ]);
        } catch (\RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    public function attachPayment(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'payment_intent_id' => 'required|string',
            'payment_method_id' => 'required|string',
            'booking_id' => 'required|exists:bookings,id',
        ]);

        try {
            $intent = $this->paymongo->attachPaymentMethod(
                $validated['payment_intent_id'],
                $validated['payment_method_id'],
                env('APP_URL') . '/api/payment/return?booking_id=' . $validated['booking_id']
            );

            $status = $intent['attributes']['status'];

            if ($status === 'succeeded') {
                $this->markBookingPaid($validated['booking_id']);
            }

            return response()->json([
                'message' => 'Payment processed',
                'status' => $status,
                'next_action' => $intent['attributes']['next_action'] ?? null,
            ]);
        } catch (\RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    public function webhook(Request $request): JsonResponse
    {
        $payload = $request->getContent();
        $signature = $request->header('Paymongo-Signature');

        if (!$this->paymongo->verifyWebhookSignature($payload, $signature)) {
            Log::warning('PayMongo webhook: invalid signature');
            return response()->json(['message' => 'Invalid signature'], 401);
        }

        $event = json_decode($payload, true);
        $eventType = $event['data']['attributes']['type'] ?? null;

        Log::info('PayMongo webhook received', ['type' => $eventType]);

        if ($eventType === 'payment.paid' || $eventType === 'source.chargeable') {
            $metadata = $event['data']['attributes']['data']['attributes']['metadata'] ?? [];
            $bookingId = $metadata['booking_id'] ?? null;

            if ($bookingId) {
                $this->markBookingPaid($bookingId);
            }
        }

        return response()->json(['message' => 'Webhook processed']);
    }

    public function paymentReturn(Request $request): JsonResponse
    {
        $bookingId = $request->query('booking_id');

        if ($bookingId) {
            $booking = Booking::find($bookingId);
            if ($booking) {
                return response()->json([
                    'booking_ref' => $booking->booking_ref,
                    'status' => $booking->payment_status,
                ]);
            }
        }

        return response()->json(['message' => 'Payment return processed']);
    }

    private function markBookingPaid(string|int $bookingId): void
    {
        $booking = Booking::with('user', 'tourPackage')->find($bookingId);

        if (!$booking || $booking->payment_status === 'paid') {
            return;
        }

        $booking->update(['payment_status' => 'paid']);

        if ($booking->status === 'pending') {
            $booking->update(['status' => 'confirmed']);
        }

        // Send SMS confirmation
        if ($booking->user->phone) {
            $this->semaphore->sendBookingConfirmation(
                $booking->user->phone,
                $booking->booking_ref,
                $booking->tourPackage->title,
                $booking->tour_date->format('M d, Y')
            );
        }
    }
}