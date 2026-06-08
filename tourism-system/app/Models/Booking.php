<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Booking extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_ref', 'user_id', 'tour_package_id', 'tour_date',
        'number_of_people', 'total_price', 'status', 'payment_status',
        'special_requests',
    ];

    protected function casts(): array
    {
        return [
            'tour_date' => 'date',
            'total_price' => 'decimal:2',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function tourPackage(): BelongsTo
    {
        return $this->belongsTo(TourPackage::class);
    }

    public function participants(): HasMany
    {
        return $this->hasMany(BookingParticipant::class);
    }

    public function qrTickets(): HasMany
    {
        return $this->hasMany(QrTicket::class);
    }

    public function guideAssignment(): HasOne
    {
        return $this->hasOne(GuideAssignment::class);
    }

    public function tourProgress(): HasMany
    {
        return $this->hasMany(TourProgress::class);
    }

    public function review(): HasOne
    {
        return $this->hasOne(Review::class);
    }

    public static function generateBookingRef(): string
    {
        $prefix = 'BK-' . now()->format('ymd') . '-';
        $chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        $suffix = '';
        for ($i = 0; $i < 4; $i++) {
            $suffix .= $chars[random_int(0, strlen($chars) - 1)];
        }
        return $prefix . $suffix;
    }
}