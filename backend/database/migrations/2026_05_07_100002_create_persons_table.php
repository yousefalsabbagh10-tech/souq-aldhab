<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('persons', function (Blueprint $table) {
            $table->id();
            $table->string('full_name');
            $table->string('father_name')->nullable();
            $table->string('mother_name')->nullable();
            $table->string('national_id')->nullable()->index();
            $table->date('birth_date')->nullable();
            $table->string('address')->nullable();
            $table->string('id_image_path')->nullable();
            $table->string('person_image_path')->nullable();
            $table->string('fingerprint_path')->nullable();
            $table->integer('risk_score')->default(0);
            $table->enum('risk_level', ['low', 'medium', 'high'])->default('low');
            $table->integer('total_visits')->default(0);
            $table->integer('total_reports')->default(0);
            $table->timestamp('last_seen_at')->nullable();
            $table->boolean('is_blacklisted')->default(false);
            $table->boolean('is_watchlisted')->default(false);
            $table->text('security_notes')->nullable();
            // For fuzzy matching
            $table->string('name_soundex')->nullable()->index();
            $table->string('name_normalized')->nullable()->index();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('persons');
    }
};
