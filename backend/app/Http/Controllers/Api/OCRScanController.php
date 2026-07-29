<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\OCRScan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OCRScanController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $scans = OCRScan::with(['user', 'matchedPerson', 'matchedReport'])
            ->when($request->document_type, fn($query, $type) => $query->where('document_type', $type))
            ->when($request->match_status, fn($query, $status) => $query->where('match_status', $status))
            ->when($request->user_id, fn($query, $userId) => $query->where('user_id', $userId))
            ->when($request->search, fn($query, $search) => $query->where(function ($q) use ($search) {
                $q->where('document_type', 'like', "%{$search}%")
                  ->orWhere('match_status', 'like', "%{$search}%")
                  ->orWhereHas('user', fn($u) => $u->where('name', 'like', "%{$search}%"));
            }))
            ->latest()
            ->paginate($request->per_page ?? 20);

        return response()->json($scans);
    }

    public function show(OCRScan $ocrScan): JsonResponse
    {
        return response()->json($ocrScan->load(['user', 'matchedPerson', 'matchedReport']));
    }
}
