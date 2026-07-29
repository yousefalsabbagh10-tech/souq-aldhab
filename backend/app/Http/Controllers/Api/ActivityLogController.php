<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Spatie\Activitylog\Models\Activity;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ActivityLogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $logs = Activity::with(['causer', 'subject'])
            ->when($request->search, fn($query, $search) => $query->where(function ($q) use ($search) {
                $q->where('description', 'like', "%{$search}%")
                  ->orWhere('log_name', 'like', "%{$search}%")
                  ->orWhere('event', 'like', "%{$search}%")
                  ->orWhereHas('causer', fn($c) => $c->where('name', 'like', "%{$search}%"));
            }))
            ->latest()
            ->paginate($request->per_page ?? 50);

        return response()->json($logs);
    }

    public function show(Activity $activity): JsonResponse
    {
        return response()->json($activity->load(['causer', 'subject']));
    }
}
