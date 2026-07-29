<?php

namespace App\Services;

use App\Models\Shop;
use App\Models\Report;
use App\Models\ShopStatistic;
use Illuminate\Support\Facades\DB;

class ShopStatisticsService
{
    /**
     * Update statistics for a specific shop.
     * 
     * @param Shop $shop
     * @return void
     */
    public function updateStats(Shop $shop): void
    {
        $stats = ShopStatistic::firstOrNew(['shop_id' => $shop->id]);

        $reports = Report::where('shop_id', $shop->id);
        
        $stats->total_reports = $reports->count();
        $stats->pending_reports = $reports->where('status', 'pending')->count();
        $confirmed = $reports->where('status', 'confirmed')->count();
        $falseReports = $reports->where('status', 'false_report')->count();
        
        // Calculate trust score based on confirmed vs false reports
        if ($stats->total_reports > 0) {
            $stats->trust_score = max(0, 100 - (($falseReports / $stats->total_reports) * 100));
        } else {
            $stats->trust_score = 100;
        }

        // Calculate peak hour
        $peakHour = DB::table('reports')
            ->select(DB::raw('HOUR(created_at) as hour, count(*) as count'))
            ->where('shop_id', $shop->id)
            ->groupBy('hour')
            ->orderBy('count', 'desc')
            ->first();

        $stats->peak_hour = $peakHour ? $peakHour->hour : null;
        $stats->last_report_at = $shop->reports()->latest()->first()?->created_at;

        $stats->save();
    }
}
