<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

class TourPackage extends Model
{
    use HasFactory;

    protected $fillable = [
        'title', 'slug', 'description', 'duration_days',
        'price_per_person', 'max_capacity', 'difficulty',
        'cover_image', 'status',
    ];

    protected function casts(): array
    {
        return [
            'price_per_person' => 'decimal:2',
            'duration_days' => 'integer',
            'max_capacity' => 'integer',
        ];
    }

    public function spots(): BelongsToMany
    {
        return $this->belongsToMany(TouristSpot::class, 'tour_package_spots', 'tour_package_id', 'spot_id')
            ->withPivot(['visit_order', 'estimated_minutes'])
            ->withTimestamps()
            ->orderByPivot('visit_order');
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }
}