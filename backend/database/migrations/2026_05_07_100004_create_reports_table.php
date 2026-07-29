<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reports', function (Blueprint $table) {
            $table->id();
            $table->string('report_number')->unique(); // AUTO: RPT-2026-0001
            $table->foreignId('shop_id')->constrained();
            $table->foreignId('shop_employee_id')->nullable()->constrained('shop_employees')->nullOnDelete();
            $table->foreignId('person_id')->nullable()->constrained('persons')->nullOnDelete();
            $table->foreignId('created_by')->constrained('users');

            // Suspicion details
            $table->json('suspicion_reasons'); // array of reasons
            $table->boolean('has_invoice')->default(false);
            $table->text('details')->nullable();

            // Risk
            $table->integer('risk_score')->default(0);
            $table->enum('risk_level', ['low', 'medium', 'high'])->default('low');

            // Status
            $table->enum('status', [
                'pending',
                'under_investigation',
                'confirmed',
                'false_report',
                'closed'
            ])->default('pending');

            // QR
            $table->string('qr_code')->nullable()->unique();

            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['status', 'created_at']);
            $table->index('risk_level');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reports');
    }
};
