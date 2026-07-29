<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('shop_statistics', function (Blueprint $table) {
            $table->id();
            $table->foreignId('shop_id')->constrained()->onDelete('cascade');
            $table->year('year');
            $table->tinyInteger('month'); // 1-12
            $table->integer('total_reports')->default(0);
            $table->integer('confirmed_reports')->default(0);
            $table->integer('false_reports')->default(0);
            $table->integer('pending_reports')->default(0);
            $table->decimal('avg_risk_score', 5, 2)->default(0);
            $table->integer('unique_sellers')->default(0);
            $table->timestamps();

            $table->unique(['shop_id', 'year', 'month']);
        });

        Schema::create('person_visits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('person_id')->constrained('persons')->onDelete('cascade');
            $table->foreignId('shop_id')->constrained()->onDelete('cascade');
            $table->foreignId('report_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamp('visited_at');
            $table->timestamps();

            $table->index(['person_id', 'visited_at']);
            $table->index(['shop_id', 'visited_at']);
        });

        Schema::create('report_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained()->onDelete('cascade');
            $table->foreignId('changed_by')->constrained('users');
            $table->string('from_status')->nullable();
            $table->string('to_status');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('report_histories');
        Schema::dropIfExists('person_visits');
        Schema::dropIfExists('shop_statistics');
    }
};
