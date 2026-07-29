<?php

namespace App\Services;

use App\Models\Report;
use App\Models\Person;
use App\Models\Alert;
use App\Models\Shop;
use Carbon\Carbon;

class AlertRuleEngineService
{
    /**
     * Run all security rules for a given report.
     * 
     * @param Report $report
     * @return void
     */
    public function process(Report $report): void
    {
        $this->checkFrequentSeller($report);
        $this->checkNightActivity($report);
        $this->checkShopTrust($report);
        $this->checkMissingInvoice($report);
        $this->checkSimilarGold($report);
    }

    /**
     * Rule: Person visited > 3 shops in the last 7 days.
     */
    protected function checkFrequentSeller(Report $report): void
    {
        $person = $report->person;
        if (!$person) return;

        $recentShopsCount = Report::where('person_id', $person->id)
            ->where('created_at', '>=', now()->subDays(7))
            ->distinct()
            ->count('shop_id');

        if ($recentShopsCount >= 3) {
            Alert::create([
                'type' => 'repeated_seller',
                'severity' => 'warning',
                'title' => 'بائع متجول متكرر',
                'description' => "الشخص {$person->full_name} زار {$recentShopsCount} محلات مختلفة خلال أسبوع.",
                'triggered_by_report_id' => $report->id,
                'alertable_id' => $person->id,
                'alertable_type' => \App\Models\Person::class,
            ]);
        }
    }

    /**
     * Rule: Report submitted during late night hours (e.g., 10 PM - 8 AM).
     */
    protected function checkNightActivity(Report $report): void
    {
        $hour = $report->created_at->hour;
        if ($hour >= 22 || $hour < 6) {
            Alert::create([
                'type' => 'night_activity',
                'severity' => 'info',
                'title' => 'نشاط ليلي',
                'description' => "تم تسجيل بلاغ في وقت متأخر ({$report->created_at->format('H:i')}).",
                'triggered_by_report_id' => $report->id,
                'alertable_id' => $report->shop_id,
                'alertable_type' => \App\Models\Shop::class,
            ]);
        }
    }

    /**
     * Rule: Shop with low trust score reporting.
     */
    protected function checkShopTrust(Report $report): void
    {
        $shop = $report->shop;
        if ($shop && $shop->trust_score < 60) {
            Alert::create([
                'type' => 'false_report_shop',
                'severity' => 'warning',
                'title' => 'بلاغ من محل منخفض الثقة',
                'description' => "محل {$shop->name} يمتلك معدل ثقة منخفض ({$shop->trust_score}%).",
                'triggered_by_report_id' => $report->id,
                'alertable_id' => $shop->id,
                'alertable_type' => \App\Models\Shop::class,
            ]);
        }
    }

    /**
     * Rule: High value gold without invoice.
     */
    protected function checkMissingInvoice(Report $report): void
    {
        if (!$report->has_invoice) {
            Alert::create([
                'type' => 'missing_invoice',
                'severity' => 'warning',
                'title' => 'عملية بدون فاتورة',
                'description' => "تم تسجيل عملية بيع ذهب بدون وجود فاتورة أصلية.",
                'triggered_by_report_id' => $report->id,
                'alertable_id' => $report->person_id,
                'alertable_type' => \App\Models\Person::class,
            ]);
        }
    }

    /**
     * Rule: Similar gold items found in database (stolen/suspicious).
     */
    protected function checkSimilarGold(Report $report): void
    {
        if (!in_array('similar_gold', $report->suspicion_reasons ?? [])) return;

        $hasSimilar = $report->goldItems->filter(function($item) {
            return !empty($item->phash);
        })->isNotEmpty();

        if ($hasSimilar) {
            Alert::create([
                'type' => 'similar_gold',
                'severity' => 'critical',
                'title' => 'تطابق قطعة ذهب',
                'description' => "تم رصد قطعة ذهب مشابهة لقطع مبلغ عنها سابقاً في البلاغ رقم {$report->report_number}.",
                'triggered_by_report_id' => $report->id,
                'alertable_id' => $report->id,
                'alertable_type' => \App\Models\Report::class,
            ]);
        }
    }
}
