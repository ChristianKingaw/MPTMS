<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QrTicket extends Model
{
    use HasFactory;

    protected $fillable = [
        'participant_id', 'booking_id', 'qr_token',
        'qr_image_url', 'is_scanned', 'scanned_at',
        'scanned_by', 'expires_at',
    ];

    protected function casts(): array
    {
        return [
            'is_scanned' => 'boolean',
            'scanned_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }

    public function participant(): BelongsTo
    {
        return $this->belongsTo(BookingParticipant::class, 'participant_id');
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    public function scannedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'scanned_by');
    }

    public static function generateToken(): string
    {
        return bin2hex(random_bytes(32));
    }
}