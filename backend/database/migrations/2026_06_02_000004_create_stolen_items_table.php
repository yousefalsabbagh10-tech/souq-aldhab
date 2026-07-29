<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stolen_items', function (Blueprint $table) {
            $table->id();
            $table->string('item_code')->unique();
            $table->foreignId('reported_by_shop_id')->nullable()->constrained('shops')->nullOnDelete();
            $table->foreignId('reported_by_police_station_id')->nullable()->constrained('police_stations')->nullOnDelete();
            $table->foreignId('reported_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('related_person_id')->nullable()->constrained('persons')->nullOnDelete();
            $table->string('type')->nullable();
            $table->decimal('weight', 8, 3)->nullable();
            $table->string('karat')->nullable();
            $table->text('description')->nullable();
            $table->json('image_paths')->nullable();
            $table->timestamp('reported_at')->nullable();
            $table->enum('status', ['reported', 'under_review', 'investigated', 'recovered', 'closed'])->default('reported');
            $table->enum('risk_level', ['low', 'medium', 'high'])->default('medium');
            $table->string('location')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
            $table->index(['status', 'risk_level', 'reported_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stolen_items');
    }
};
