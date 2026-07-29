<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('investigations', function (Blueprint $table) {
            $table->id();
            $table->string('case_number')->unique(); // CASE-2026-0001
            $table->string('title');
            $table->text('description')->nullable();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('created_by')->constrained('users');
            $table->enum('status', ['open', 'in_progress', 'suspended', 'closed'])->default('open');
            $table->enum('priority', ['low', 'medium', 'high', 'urgent'])->default('medium');
            $table->timestamp('opened_at')->useCurrent();
            $table->timestamp('closed_at')->nullable();
            $table->text('conclusion')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        // Pivot: investigation ↔ reports
        Schema::create('investigation_report', function (Blueprint $table) {
            $table->id();
            $table->foreignId('investigation_id')->constrained()->onDelete('cascade');
            $table->foreignId('report_id')->constrained()->onDelete('cascade');
            $table->timestamps();
            $table->unique(['investigation_id', 'report_id']);
        });

        // Pivot: investigation ↔ persons
        Schema::create('investigation_person', function (Blueprint $table) {
            $table->id();
            $table->foreignId('investigation_id')->constrained()->onDelete('cascade');
            $table->foreignId('person_id')->constrained('persons')->onDelete('cascade');
            $table->string('role')->nullable(); // suspect, witness, etc.
            $table->timestamps();
            $table->unique(['investigation_id', 'person_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('investigation_person');
        Schema::dropIfExists('investigation_report');
        Schema::dropIfExists('investigations');
    }
};
