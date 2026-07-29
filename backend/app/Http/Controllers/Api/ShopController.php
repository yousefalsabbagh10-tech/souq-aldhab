<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Shop;
use App\Services\RiskScoringService;
use Illuminate\Http\Request;

class ShopController extends Controller
{
    protected $riskService;

    public function __construct(RiskScoringService $riskService)
    {
        $this->riskService = $riskService;
    }

    public function index(Request $request)
    {
        $shops = Shop::withCount(['reports'])->paginate($request->per_page ?? 50);
        return response()->json($shops);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'owner_name' => 'required|string|max:255',
            'license_number' => 'required|string|unique:shops',
            'address' => 'required|string',
            'phone' => 'required|string',
        ]);

        $shop = Shop::create($validated);
        return response()->json($shop, 201);
    }

    public function show(Shop $shop)
    {
        return response()->json($shop);
    }

    public function update(Request $request, Shop $shop)
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'owner_name' => 'sometimes|string|max:255',
            'address' => 'sometimes|string',
            'phone' => 'sometimes|string',
            'is_active' => 'sometimes|boolean',
        ]);

        $shop->update($validated);
        return response()->json($shop);
    }

    public function statistics(Shop $shop)
    {
        $stats = $shop->statistics()->latest()->first();
        return response()->json($stats);
    }

    public function trustScore(Shop $shop)
    {
        $stats = $shop->statistics()->latest()->first();
        
        if (!$stats) {
            return response()->json(['trust_score' => 50.0]);
        }

        $score = $this->riskService->calculateShopTrustScore([
            'total_reports' => $stats->total_reports,
            'confirmed_reports' => $stats->confirmed_reports,
            'false_reports' => $stats->false_reports,
            'avg_report_speed_hours' => $stats->avg_report_speed_hours,
        ]);

        $shop->update(['trust_score' => $score]);

        return response()->json(['trust_score' => $score]);
    }
    public function destroy(Request $request, Shop $shop)
    {
        abort_unless($request->user()->hasRole(['supervisor', 'police']), 403, 'غير مصرح لك بحذف بيانات المحل.');
        $shop->delete();
        return response()->json(['message' => 'تم حذف بيانات المحل بنجاح.']);
    }
}
