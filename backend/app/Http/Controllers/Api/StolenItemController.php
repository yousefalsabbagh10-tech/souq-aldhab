<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StolenItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class StolenItemController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $items = StolenItem::with(['reportedByShop', 'reportedByPoliceStation', 'reportedByUser', 'relatedPerson', 'creator'])
            ->when($request->status, fn($query, $status) => $query->where('status', $status))
            ->when($request->risk_level, fn($query, $level) => $query->where('risk_level', $level))
            ->when($request->reported_by_shop_id, fn($query, $id) => $query->where('reported_by_shop_id', $id))
            ->when($request->reported_by_police_station_id, fn($query, $id) => $query->where('reported_by_police_station_id', $id))
            ->latest('reported_at')
            ->paginate($request->per_page ?? 20);

        return response()->json($items);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'item_code' => 'required|string|max:255|unique:stolen_items,item_code',
            'reported_by_shop_id' => 'nullable|exists:shops,id',
            'reported_by_police_station_id' => 'nullable|exists:police_stations,id',
            'reported_by_user_id' => 'nullable|exists:users,id',
            'related_person_id' => 'nullable|exists:persons,id',
            'type' => 'nullable|string|max:255',
            'weight' => 'nullable|numeric',
            'karat' => 'nullable|string|max:50',
            'description' => 'nullable|string',
            'image_paths' => 'nullable|array',
            'image_paths.*' => 'string',
            'reported_at' => 'nullable|date',
            'status' => ['nullable', Rule::in(['reported', 'under_review', 'investigated', 'recovered', 'closed'])],
            'risk_level' => ['nullable', Rule::in(['low', 'medium', 'high'])],
            'location' => 'nullable|string|max:255',
        ]);

        $validated['created_by'] = $request->user()->id;
        $validated['reported_by_user_id'] = $validated['reported_by_user_id'] ?? $request->user()->id;

        if (! isset($validated['reported_by_shop_id']) && $request->user()->shop_id) {
            $validated['reported_by_shop_id'] = $request->user()->shop_id;
        }

        $item = StolenItem::create($validated);

        return response()->json($item->load(['reportedByShop', 'reportedByPoliceStation', 'relatedPerson', 'creator']), 201);
    }

    public function show(StolenItem $stolenItem): JsonResponse
    {
        return response()->json($stolenItem->load(['reportedByShop', 'reportedByPoliceStation', 'reportedByUser', 'relatedPerson', 'creator']));
    }

    public function update(Request $request, StolenItem $stolenItem): JsonResponse
    {
        $validated = $request->validate([
            'item_code' => ['sometimes', 'string', 'max:255', Rule::unique('stolen_items', 'item_code')->ignore($stolenItem->id)],
            'reported_by_shop_id' => 'nullable|exists:shops,id',
            'reported_by_police_station_id' => 'nullable|exists:police_stations,id',
            'reported_by_user_id' => 'nullable|exists:users,id',
            'related_person_id' => 'nullable|exists:persons,id',
            'type' => 'nullable|string|max:255',
            'weight' => 'nullable|numeric',
            'karat' => 'nullable|string|max:50',
            'description' => 'nullable|string',
            'image_paths' => 'nullable|array',
            'image_paths.*' => 'string',
            'reported_at' => 'nullable|date',
            'status' => ['nullable', Rule::in(['reported', 'under_review', 'investigated', 'recovered', 'closed'])],
            'risk_level' => ['nullable', Rule::in(['low', 'medium', 'high'])],
            'location' => 'nullable|string|max:255',
        ]);

        $stolenItem->update($validated);

        return response()->json($stolenItem->load(['reportedByShop', 'reportedByPoliceStation', 'reportedByUser', 'relatedPerson', 'creator']));
    }

    public function destroy(Request $request, StolenItem $stolenItem): JsonResponse
    {
        abort_unless($request->user()->hasRole(['supervisor', 'police']), 403, 'غير مصرح لك بحذف العنصر المسروق.');
        $stolenItem->delete();

        return response()->json(['message' => 'تم حذف العنصر المسروق بنجاح.']);
    }
}
