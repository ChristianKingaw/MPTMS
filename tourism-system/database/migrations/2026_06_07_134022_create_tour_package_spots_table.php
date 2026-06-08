<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tour_package_spots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tour_package_id')->constrained('tour_packages')->cascadeOnDelete();
            $table->foreignId('spot_id')->constrained('tourist_spots')->restrictOnDelete();
            $table->integer('visit_order');
            $table->integer('estimated_minutes')->nullable();
            $table->timestamps();

            $table->index(['tour_package_id', 'visit_order']);
            $table->index('spot_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tour_package_spots');
    }
};