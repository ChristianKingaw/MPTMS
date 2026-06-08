<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SemaphoreService
{
    private string $baseUrl;
    private string $apiKey;
    private string $senderName;

    public function __construct()
    {
        $this->baseUrl = 'https://api.semaphore.co/api/v4';
        $this->apiKey = env('SEMAPHORE_API_KEY', '');
        $this->senderName = env('SEMAPHORE_SENDER_NAME', 'MPTMS');
    }

    public function sendSms(string $phoneNumber, string $message): bool
    {
        if (empty($this->apiKey)) {
            Log::info('Semaphore SMS skipped (no API key): ' . $message);
            return false;
        }

        $formattedPhone = $this->formatPhone($phoneNumber);

        $response = Http::post($this->baseUrl . '/messages', [
            'apikey' => $this->apiKey,
            'number' => $formattedPhone,
            'message' => $this->senderName . ': ' . $message,
        ]);

        if (!$response->successful()) {
            Log::error('Semaphore SMS failed', [
                'phone' => $formattedPhone,
                'response' => $response->body(),
            ]);
            return false;
        }

        Log::info('Semaphore SMS sent', [
            'phone' => $formattedPhone,
            'message' => $message,
        ]);

        return true;
    }

    public function sendBulk(array $phoneNumbers, string $message): array
    {
        $results = [];
        foreach ($phoneNumbers as $phone) {
            $results[$phone] = $this->sendSms($phone, $message);
        }
        return $results;
    }

    public function sendBookingConfirmation(string $phone, string $bookingRef, string $tourName, string $tourDate): bool
    {
        $message = "Your booking {$bookingRef} for {$tourName} on {$tourDate} has been confirmed. Thank you for choosing MPTMS!";
        return $this->sendSms($phone, $message);
    }

    public function sendBookingReminder(string $phone, string $bookingRef, string $tourName, string $tourDate): bool
    {
        $message = "Reminder: Your tour {$tourName} ({$bookingRef}) is scheduled for {$tourDate}. Please arrive 15 minutes early.";
        return $this->sendSms($phone, $message);
    }

    public function sendTourCompleted(string $phone, string $bookingRef, string $tourName): bool
    {
        $message = "Your tour {$tourName} ({$bookingRef}) has been completed. We hope you enjoyed! Leave a review on the MPTMS app.";
        return $this->sendSms($phone, $message);
    }

    private function formatPhone(string $phone): string
    {
        $phone = preg_replace('/[^0-9]/', '', $phone);

        if (str_starts_with($phone, '0')) {
            $phone = '63' . substr($phone, 1);
        }

        if (!str_starts_with($phone, '63')) {
            $phone = '63' . $phone;
        }

        return $phone;
    }
}