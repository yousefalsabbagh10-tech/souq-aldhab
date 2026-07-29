<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Watchlist;
use Illuminate\Http\Request;

class WatchlistController extends Controller
{
    public function index()
    {
        return response()->json(Watchlist::with(['person', 'author'])->where('is_active', true)->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'person_id' => 'required|exists:persons,id',
            'reason' => 'required|string',
            'risk_level' => 'required|in:low,medium,high',
        ]);

        $validated['added_by'] = auth()->id();
        $validated['is_active'] = true;

        $watchlist = Watchlist::create($validated);
        
        // Update person risk level
        $watchlist->person->update(['risk_level' => $validated['risk_level']]);

        return response()->json($watchlist, 201);
    }

    public function destroy(Watchlist $watchlist)
    {
        $watchlist->update(['is_active' => false]);
        return response()->json(['message' => 'تمت الإزالة من قائمة المراقبة.']);
    }
}
