<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('risk_scores', function (Blueprint $table) {
            $table->id();
            $table->morphs('scorable'); // person or shop
            $table->integer('score'); // 0-100
            $table->enum('level', ['low', 'medium', 'high'])->default('low');
            $table->json('factors'); // breakdown of score factors
            $table->integer('reports_count')->default(0);
            $table->integer('visits_count')->default(0);
            $table->integer('shops_visited')->default(0);
            $table->boolean('has_invoice_history')->default(true);
            $table->boolean('has_previous_reports')->default(false);
            $table->boolean('has_night_activity')->default(false);
            $table->timestamps();

        });
    }

    public function down(): void
    {
        Schema::dropIfExists('risk_scores');
    }
};
