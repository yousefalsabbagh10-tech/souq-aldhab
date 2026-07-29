<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('shops', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('owner_name');
            $table->string('license_number')->unique()->nullable();
            $table->string('phone')->nullable();
            $table->string('address')->nullable();
            $table->string('location_lat')->nullable();
            $table->string('location_lng')->nullable();
            $table->enum('license_status', ['active', 'expired', 'suspended'])->default('active');
            $table->enum('trust_level', ['trusted', 'moderate', 'watch'])->default('moderate');
            $table->integer('total_reports')->default(0);
            $table->integer('confirmed_reports')->default(0);
            $table->integer('false_reports')->default(0);
            $table->decimal('trust_score', 5, 2)->default(50.00);
            $table->boolean('is_active')->default(true);
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('shops');
    }
};
