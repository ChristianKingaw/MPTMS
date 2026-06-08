<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('guide_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->unique()->constrained('bookings')->cascadeOnDelete();
            $table->foreignId('guide_id')->constrained('users')->restrictOnDelete();
            $table->enum('status', ['assigned', 'accepted', 'declined', 'completed'])->default('assigned');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index('guide_id');
            $table->index(['guide_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('guide_assignments');
    }
};