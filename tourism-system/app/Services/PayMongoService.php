<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class PayMongoService
{
    private string $baseUrl;
    private string $secretKey;
    private string $webhookSecret;

    public function __construct()
    {
        $this->baseUrl = rtrim(env('PAYMONGO_BASE_URL', 'https://api.paymongo.com/v1'), '/');
        $this->secretKey = env('PAYMONGO_SECRET_KEY', '');
        $this->webhookSecret = env('PAYMONGO_WEBHOOK_SECRET', '');
    }

    public function createPaymentIntent(float $amount, string $description, array $metadata = []): array
    {
        $response = Http::withBasicAuth($this->secretKey, '')
            ->acceptJson()
            ->post($this->baseUrl . '/payment_intents', [
                'data' => [
                    'attributes' => [
                        'amount' => (int) ($amount * 100), // centavos
                        'currency' => 'PHP',
                        'description' => $description,
                        'statement_descriptor' => 'MPTMS Tourism',
                        'payment_method_allowed' => ['gcash', 'card', 'paymaya'],
                        'metadata' => $metadata,
                    ],
                ],
            ]);

        if (!$response->successful()) {
            Log::error('PayMongo createPaymentIntent failed', $response->json());
            throw new \RuntimeException('Payment intent creation failed: ' . $response->body());
        }

        return $response->json()['data'];
    }

    public function attachPaymentMethod(string $paymentIntentId, string $paymentMethodId, string $returnUrl = ''): array
    {
        $response = Http::withBasicAuth($this->secretKey, '')
            ->acceptJson()
            ->post($this->baseUrl . '/payment_intents/' . $paymentIntentId . '/attach', [
                'data' => [
                    'attributes' => [
                        'payment_method' => $paymentMethodId,
                        'return_url' => $returnUrl ?: env('APP_URL') . '/payment/return',
                    ],
                ],
            ]);

        if (!$response->successful()) {
            Log::error('PayMongo attachPaymentMethod failed', $response->json());
            throw new \RuntimeException('Payment method attachment failed: ' . $response->body());
        }

        return $response->json()['data'];
    }

    public function createPaymentMethod(array $details): array
    {
        $response = Http::withBasicAuth($this->secretKey, '')
            ->acceptJson()
            ->post($this->baseUrl . '/payment_methods', [
                'data' => [
                    'attributes' => [
                        'type' => $details['type'] ?? 'gcash',
                        'details' => $details,
                        'billing' => $details['billing'] ?? null,
                    ],
                ],
            ]);

        if (!$response->successful()) {
            Log::error('PayMongo createPaymentMethod failed', $response->json());
            throw new \RuntimeException('Payment method creation failed: ' . $response->body());
        }

        return $response->json()['data'];
    }

    public function createGcashSource(float $amount, string $description): array
    {
        $response = Http::withBasicAuth($this->secretKey, '')
            ->acceptJson()
            ->post($this->baseUrl . '/sources', [
                'data' => [
                    'attributes' => [
                        'amount' => (int) ($amount * 100),
                        'currency' => 'PHP',
                        'type' => 'gcash',
                        'redirect' => [
                            'success' => env('APP_URL') . '/api/payment/success',
                            'failed' => env('APP_URL') . '/api/payment/failed',
                        ],
                        'description' => $description,
                    ],
                ],
            ]);

        if (!$response->successful()) {
            Log::error('PayMongo createGcashSource failed', $response->json());
            throw new \RuntimeException('GCash source creation failed: ' . $response->body());
        }

        return $response->json()['data'];
    }

    public function retrievePaymentIntent(string $paymentIntentId): array
    {
        $response = Http::withBasicAuth($this->secretKey, '')
            ->acceptJson()
            ->get($this->baseUrl . '/payment_intents/' . $paymentIntentId);

        if (!$response->successful()) {
            Log::error('PayMongo retrievePaymentIntent failed', $response->json());
            throw new \RuntimeException('Failed to retrieve payment intent: ' . $response->body());
        }

        return $response->json()['data'];
    }

    public function verifyWebhookSignature(string $payload, string $signature): bool
    {
        if (empty($this->webhookSecret)) {
            return true;
        }

        $computedSignature = hash_hmac('sha256', $payload, $this->webhookSecret);
        return hash_equals($computedSignature, $signature);
    }
}