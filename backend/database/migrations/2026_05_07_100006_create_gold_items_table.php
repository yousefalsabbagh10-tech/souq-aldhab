<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gold_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained()->onDelete('cascade');
            $table->enum('type', ['ring', 'necklace', 'bracelet', 'earring', 'coin', 'bar', 'other']);
            $table->decimal('weight', 8, 3)->nullable(); // grams
            $table->enum('karat', ['18', '21', '22', '24', 'unknown'])->default('unknown');
            $table->enum('color', ['yellow', 'white', 'rose', 'mixed', 'unknown'])->default('yellow');
            $table->string('serial_number')->nullable()->index();
            $table->text('engravings')->nullable();
            $table->text('description')->nullable();
            $table->string('image_path')->nullable();
            // Image hashes for similarity detection
            $table->string('phash')->nullable()->index();
            $table->string('dhash')->nullable()->index();
            $table->string('ahash')->nullable()->index();
            $table->enum('status', ['reported', 'recovered', 'unknown'])->default('reported');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gold_items');
    }
};
