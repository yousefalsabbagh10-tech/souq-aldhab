<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Alert;
use Illuminate\Http\Request;

class AlertController extends Controller
{
    public function index()
    {
        $alerts = Alert::with(['alertable', 'triggeredByReport.shop'])
            ->orderBy('created_at', 'desc')
            ->paginate(15);
            
        return response()->json($alerts);
    }

    public function show(Alert $alert)
    {
        return response()->json($alert->load(['alertable', 'triggeredByReport.shop']));
    }

    public function live()
    {
        $alerts = Alert::with(['alertable', 'triggeredByReport.shop'])
            ->where('is_resolved', false)
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();
            
        return response()->json($alerts);
    }

    public function resolve(Request $request, Alert $alert)
    {
        $validated = $request->validate([
            'resolution_notes' => 'required|string',
        ]);

        $alert->update([
            'is_resolved' => true,
            'resolution_notes' => $validated['resolution_notes'],
            'resolved_at' => now(),
            'resolved_by' => auth()->id(),
        ]);

        return response()->json($alert);
    }
}
