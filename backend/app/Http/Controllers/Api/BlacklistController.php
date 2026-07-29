<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Blacklist;
use Illuminate\Http\Request;

class BlacklistController extends Controller
{
    public function index()
    {
        return response()->json(Blacklist::with(['person', 'author'])->where('is_active', true)->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'person_id' => 'required|exists:persons,id',
            'reason' => 'required|string',
            'incident_date' => 'nullable|date',
            'criminal_record_reference' => 'nullable|string',
        ]);

        $validated['added_by'] = auth()->id();
        $validated['is_active'] = true;

        $blacklist = Blacklist::create($validated);
        
        // Update person status
        $blacklist->person->update(['is_blacklisted' => true, 'risk_level' => 'high']);

        return response()->json($blacklist, 201);
    }

    public function destroy(Blacklist $blacklist)
    {
        $blacklist->update(['is_active' => false]);
        $blacklist->person->update(['is_blacklisted' => false]);
        return response()->json(['message' => 'تمت الإزالة من القائمة السوداء.']);
    }
}
