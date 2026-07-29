<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ocr_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->enum('document_type', ['id_card', 'passport', 'invoice', 'gold', 'other']);
            $table->string('image_path');
            $table->integer('confidence')->default(0); // 0-100
            $table->boolean('success')->default(false);
            $table->integer('processing_time_ms')->nullable();
            $table->string('engine_version')->nullable();
            $table->text('error_message')->nullable();
            $table->timestamps();
        });

        Schema::create('ocr_results', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ocr_log_id')->constrained()->onDelete('cascade');
            $table->foreignId('report_id')->nullable()->constrained()->nullOnDelete();
            $table->json('extracted_data'); // full JSON from OCR service
            $table->json('applied_data')->nullable(); // what was actually used
            $table->boolean('was_reviewed')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ocr_results');
        Schema::dropIfExists('ocr_logs');
    }
};
