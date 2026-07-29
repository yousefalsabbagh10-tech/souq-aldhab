<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Investigation;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class InvestigationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $investigations = Investigation::with(['assignedTo', 'createdBy', 'reports.shop', 'persons'])
            ->when($request->status, fn($q, $s) => $q->where('status', $s))
            ->when($request->priority, fn($q, $p) => $q->where('priority', $p))
            ->latest()
            ->paginate($request->per_page ?? 20);

        return response()->json($investigations);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title'        => 'required|string|max:255',
            'description'  => 'nullable|string',
            'priority'     => 'required|in:low,medium,high,urgent',
            'assigned_to'  => 'nullable|exists:users,id',
            'report_ids'   => 'nullable|array',
            'report_ids.*' => 'exists:reports,id',
            'person_ids'   => 'nullable|array',
            'person_ids.*' => 'exists:persons,id',
        ]);

        DB::beginTransaction();
        try {
            $validated['created_by'] = $request->user()->id;
            $validated['case_number'] = 'CASE-' . date('Y') . '-' . str_pad(Investigation::count() + 1, 4, '0', STR_PAD_LEFT);
            
            $investigation = Investigation::create($validated);

            if (!empty($validated['report_ids'])) {
                $investigation->reports()->attach($validated['report_ids']);
                // Update linked reports status
                \App\Models\Report::whereIn('id', $validated['report_ids'])->update(['status' => 'under_investigation']);
            }

            if (!empty($validated['person_ids'])) {
                $investigation->persons()->attach($validated['person_ids']);
            }

            DB::commit();
            return response()->json($investigation->load(['reports', 'persons']), 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'خطأ في إنشاء القضية', 'error' => $e->getMessage()], 500);
        }
    }

    public function show(Investigation $investigation): JsonResponse
    {
        $investigation->load(['assignedTo', 'createdBy', 'reports.shop', 'reports.person', 'persons', 'reports.goldItems']);
        return response()->json($investigation);
    }

    public function update(Request $request, Investigation $investigation): JsonResponse
    {
        $validated = $request->validate([
            'title'       => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'status'      => 'sometimes|in:open,in_progress,suspended,closed',
            'priority'    => 'sometimes|in:low,medium,high,urgent',
            'assigned_to' => 'nullable|exists:users,id',
            'conclusion'  => 'nullable|string',
        ]);

        if ($validated['status'] === 'closed' && $investigation->status !== 'closed') {
            $validated['closed_at'] = now();
        }

        $investigation->update($validated);

        return response()->json($investigation);
    }

    public function attachReport(Request $request, Investigation $investigation): JsonResponse
    {
        $request->validate(['report_id' => 'required|exists:reports,id']);
        $investigation->reports()->syncWithoutDetaching([$request->report_id]);
        \App\Models\Report::where('id', $request->report_id)->update(['status' => 'under_investigation']);
        
        return response()->json(['message' => 'تم ربط البلاغ بالقضية.']);
    }

    public function attachPerson(Request $request, Investigation $investigation): JsonResponse
    {
        $request->validate(['person_id' => 'required|exists:persons,id']);
        $investigation->persons()->syncWithoutDetaching([$request->person_id]);

        return response()->json(['message' => 'تم ربط الشخص بالقضية.']);
    }
}
