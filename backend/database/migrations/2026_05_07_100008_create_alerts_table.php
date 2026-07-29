<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('alerts', function (Blueprint $table) {
            $table->id();
            $table->enum('type', [
                'repeated_seller',       // شخص زار أكثر من 3 محلات/أسبوع
                'similar_gold',          // قطعة مشابهة لبلاغ سابق
                'duplicate_phone',       // نفس الرقم مع أسماء مختلفة
                'night_activity',        // نشاط في ساعات مريبة
                'false_report_shop',     // محل يرسل بلاغات خاطئة كثيرة
                'high_risk_person',      // شخص وصل risk score > 70
                'blacklist_match',       // تطابق مع القائمة السوداء
                'missing_invoice',       // بلاغ بدون فاتورة
                'custom'                 // قاعدة مخصصة
            ]);
            $table->string('title');
            $table->text('description');
            $table->enum('severity', ['info', 'warning', 'critical'])->default('warning');
            $table->morphs('alertable'); // polymorphic: person, shop, gold_item, report
            $table->foreignId('triggered_by_report_id')->nullable()->constrained('reports')->nullOnDelete();
            $table->boolean('is_read')->default(false);
            $table->boolean('is_resolved')->default(false);
            $table->foreignId('resolved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('resolved_at')->nullable();
            $table->json('metadata')->nullable(); // extra context data
            $table->timestamps();

            $table->index(['is_read', 'is_resolved', 'created_at']);
            $table->index('severity');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('alerts');
    }
};
