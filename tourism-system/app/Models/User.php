<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    const ROLE_TOURIST = 'tourist';
    const ROLE_GUIDE = 'guide';
    const ROLE_ADMIN = 'admin';

    protected $fillable = [
        'full_name',
        'email',
        'password',
        'phone',
        'role',
        'avatar_url',
        'fcm_token',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
        ];
    }

    public function isTourist(): bool
    {
        return $this->role === self::ROLE_TOURIST;
    }

    public function isGuide(): bool
    {
        return $this->role === self::ROLE_GUIDE;
    }

    public function isAdmin(): bool
    {
        return $this->role === self::ROLE_ADMIN;
    }

    public function bookings(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Booking::class);
    }

    public function guideAssignments(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(GuideAssignment::class, 'guide_id');
    }
}