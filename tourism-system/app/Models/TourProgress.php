<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TourProgress extends Model
{
    use HasFactory;

    protected $table = 'tour_progress';

    protected $fillable = [
        'booking_id', 'spot_id', 'status',
        'started_at', 'completed_at', 'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'started_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    public function spot(): BelongsTo
    {
        return $this->belongsTo(TouristSpot::class, 'spot_id');
    }

    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}