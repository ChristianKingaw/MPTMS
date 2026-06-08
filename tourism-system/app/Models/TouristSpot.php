<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TouristSpot extends Model
{
    use HasFactory;

    protected $fillable = [
        'name', 'slug', 'description', 'location',
        'latitude', 'longitude', 'category', 'images',
        'opening_hours', 'entry_fee', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'images' => 'array',
            'entry_fee' => 'decimal:2',
            'rating' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    public function tourPackages(): BelongsToMany
    {
        return $this->belongsToMany(TourPackage::class, 'tour_package_spots', 'spot_id', 'tour_package_id')
            ->withPivot(['visit_order', 'estimated_minutes'])
            ->withTimestamps();
    }

    public function tourProgress(): HasMany
    {
        return $this->hasMany(TourProgress::class, 'spot_id');
    }
}