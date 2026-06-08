<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('qr_tickets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('participant_id')->unique()->constrained('booking_participants')->cascadeOnDelete();
            $table->foreignId('booking_id')->constrained('bookings')->cascadeOnDelete();
            $table->string('qr_token', 64)->unique();
            $table->string('qr_image_url', 500)->nullable();
            $table->boolean('is_scanned')->default(false);
            $table->timestamp('scanned_at')->nullable();
            $table->foreignId('scanned_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('expires_at');
            $table->timestamps();

            $table->index('qr_token');
            $table->index('booking_id');
            $table->index('is_scanned');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('qr_tickets');
    }
};