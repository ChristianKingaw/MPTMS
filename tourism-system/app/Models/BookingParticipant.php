<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class BookingParticipant extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_id', 'full_name', 'age', 'id_type', 'id_number',
    ];

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    public function qrTicket(): HasOne
    {
        return $this->hasOne(QrTicket::class, 'participant_id');
    }
}