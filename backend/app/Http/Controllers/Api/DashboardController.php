<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Report;
use App\Models\Alert;
use App\Models\Shop;
use App\Models\Person;
use App\Models\Investigation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /**
     * Get summary statistics for the dashboard
     */
    public function stats()
    {
        return response()->json([
            'total_reports'        => Report::count(),
            'active_alerts'        => Alert::where('is_resolved', false)->count(),
            'trusted_shops'        => Shop::where('trust_score', '>', 80)->count(),
            'total_persons'        => Person::count(),
            'high_risk_count'      => Person::where('risk_level', 'high')->count(),
            'today_reports'        => Report::whereDate('created_at', now()->today())->count(),
            'investigations_count' => Investigation::where('status', '!=', 'closed')->count(),
            'blacklisted_count'    => Person::where('is_blacklisted', true)->count(),
            'status_distribution'  => DB::table('reports')
                ->select('status', DB::raw('count(*) as value'))
                ->groupBy('status')
                ->get()
                ->map(function ($item) {
                    $names = [
                        'pending' => 'قيد الانتظار',
                        'under_investigation' => 'تحت التحقيق',
                        'confirmed' => 'مغلق/مؤكد'
                    ];
                    return [
                        'name' => $names[$item->status] ?? $item->status,
                        'value' => $item->value
                    ];
                }),
        ]);
    }

    /**
     * Get high risk persons
     */
    public function highRisk()
    {
        $persons = Person::where('risk_level', 'high')
            ->orderBy('total_reports', 'desc')
            ->limit(10)
            ->get();

        return response()->json($persons);
    }

    /**
     * Get recent alerts
     */
    public function recentAlerts()
    {
        $alerts = Alert::with(['alertable', 'triggeredByReport.shop'])
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();

        return response()->json($alerts);
    }

    /**
     * Get monthly report trends for charts (always returns last 12 months)
     */
    public function trends()
    {
        // Get actual data from DB
        $raw = Report::select(
            DB::raw('DATE_FORMAT(created_at, "%Y-%m") as month'),
            DB::raw('count(*) as count')
        )
        ->where('created_at', '>=', now()->subMonths(12)->startOfMonth())
        ->groupBy('month')
        ->orderBy('month', 'asc')
        ->get()
        ->keyBy('month');

        // Build a full 12-month range (fill zeros for empty months)
        $trends = collect();
        for ($i = 11; $i >= 0; $i--) {
            $month = now()->subMonths($i)->format('Y-m');
            $trends->push([
                'month' => $month,
                'count' => $raw->has($month) ? (int)$raw[$month]->count : 0,
            ]);
        }

        return response()->json($trends);
    }
}
