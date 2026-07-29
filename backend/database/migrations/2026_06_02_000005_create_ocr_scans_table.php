<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ocr_scans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('document_type', ['id_card', 'passport', 'invoice', 'gold', 'other']);
            $table->string('image_path');
            $table->json('extracted_data')->nullable();
            $table->string('match_status')->default('unmatched');
            $table->foreignId('matched_person_id')->nullable()->constrained('persons')->nullOnDelete();
            $table->foreignId('matched_report_id')->nullable()->constrained('reports')->nullOnDelete();
            $table->boolean('success')->default(false);
            $table->integer('confidence')->default(0);
            $table->integer('processing_time_ms')->nullable();
            $table->string('engine_version')->nullable();
            $table->text('error_message')->nullable();
            $table->timestamps();
            $table->index(['document_type', 'match_status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ocr_scans');
    }
};
