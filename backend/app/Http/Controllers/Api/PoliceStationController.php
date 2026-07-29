<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PoliceStation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PoliceStationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $stations = PoliceStation::with('creator')
            ->when($request->search, fn($query, $search) => $query->where('name', 'like', "%{$search}%"))
            ->when($request->city, fn($query, $city) => $query->where('city', 'like', "%{$city}%"))
            ->latest()
            ->paginate($request->per_page ?? 20);

        return response()->json($stations);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:100|unique:police_stations,code',
            'address' => 'nullable|string|max:500',
            'city' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:50',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
        ]);

        $validated['created_by'] = $request->user()->id;

        $station = PoliceStation::create($validated);

        return response()->json($station, 201);
    }

    public function show(PoliceStation $policeStation): JsonResponse
    {
        return response()->json($policeStation->load(['creator', 'stolenItems']));
    }

    public function update(Request $request, PoliceStation $policeStation): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'code' => ['nullable', 'string', 'max:100', Rule::unique('police_stations', 'code')->ignore($policeStation->id)],
            'address' => 'nullable|string|max:500',
            'city' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:50',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
        ]);

        $policeStation->update($validated);

        return response()->json($policeStation);
    }

    public function destroy(PoliceStation $policeStation): JsonResponse
    {
        $policeStation->delete();

        return response()->json(['message' => 'تم حذف مركز الشرطة بنجاح.']);
    }
}
