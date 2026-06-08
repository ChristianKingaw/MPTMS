<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tour_packages', function (Blueprint $table) {
            $table->id();
            $table->string('title', 300);
            $table->string('slug', 300)->unique();
            $table->text('description')->nullable();
            $table->unsignedTinyInteger('duration_days');
            $table->decimal('price_per_person', 10, 2);
            $table->integer('max_capacity');
            $table->enum('difficulty', ['easy', 'moderate', 'challenging'])->default('easy');
            $table->string('cover_image', 500)->nullable();
            $table->enum('status', ['draft', 'active', 'inactive'])->default('draft');
            $table->timestamps();

            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tour_packages');
    }
};