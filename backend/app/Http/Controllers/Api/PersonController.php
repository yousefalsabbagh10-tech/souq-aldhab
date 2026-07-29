<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Person;
use App\Models\PersonPhone;
use App\Services\DuplicateDetectionService;
use App\Services\RiskScoringService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class PersonController extends Controller
{
    public function __construct(
        private DuplicateDetectionService $duplicateService,
        private RiskScoringService $riskService,
    ) {}
    public function index(Request $request): JsonResponse
    {
        $query = Person::with(['phones'])->withCount(['reports'])
            ->when($request->search, function ($q, $search) {
                $q->where(function ($inner) use ($search) {
                    $inner->where('full_name', 'like', "%{$search}%")
                          ->orWhere('national_id', 'like', "%{$search}%")
                          ->orWhereHas('phones', fn($p) => $p->where('phone_normalized', 'like', "%{$search}%"));
                });
            })
            ->when($request->risk_level, fn($q, $level) => $q->where('risk_level', $level))
            ->when($request->is_blacklisted, fn($q) => $q->where('is_blacklisted', true))
            ->latest()
            ->paginate($request->per_page ?? 20);

        return response()->json($query);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'full_name'     => 'required|string|max:255',
            'father_name'   => 'nullable|string|max:255',
            'mother_name'   => 'nullable|string|max:255',
            'national_id'   => 'nullable|string|max:20|unique:persons',
            'birth_date'    => 'nullable|date',
            'birth_place'   => 'nullable|string|max:255',
            'registry_office' => 'nullable|string|max:255',
            'registry_number' => 'nullable|string|max:255',
            'gender'        => 'nullable|string|max:50',
            'face_color'    => 'nullable|string|max:50',
            'eye_color'     => 'nullable|string|max:50',
            'distinctive_marks' => 'nullable|string|max:255',
            'issue_date'    => 'nullable|date',
            'address'       => 'nullable|string',
            'phone'         => 'nullable|string',
            'security_notes'=> 'nullable|string',
        ]);

        // Normalize name for fuzzy matching
        $validated['name_normalized'] = $this->duplicateService->normalizeName($validated['full_name']);

        // Check for duplicates before saving
        $potentialDuplicates = Person::where('name_normalized', 'like',
            '%' . substr($validated['name_normalized'], 0, 5) . '%'
        )->limit(50)->get()->toArray();

        $duplicates = $this->duplicateService->findSimilarPersonsByName(
            $validated['full_name'],
            $potentialDuplicates
        );

        // If high similarity duplicates exist, return them for review
        if (! empty($duplicates) && $duplicates[0]['similarity'] >= 90) {
            return response()->json([
                'warning'    => 'تم العثور على أشخاص مشابهين',
                'duplicates' => $duplicates,
                'action'     => 'confirm_or_create',
            ], 409);
        }

        $person = Person::create($validated);

        // Save phone
        if ($request->phone) {
            $normalized = $this->duplicateService->normalizePhone($request->phone);
            $isDuplicated = $this->duplicateService->isPhoneDuplicated($normalized);

            $person->phones()->create([
                'phone_raw'        => $request->phone,
                'phone_normalized' => $normalized,
                'is_primary'       => true,
            ]);

            if ($isDuplicated) {
                // Trigger duplicate phone alert
                \App\Models\Alert::create([
                    'type'        => 'duplicate_phone',
                    'title'       => 'رقم هاتف مكرر',
                    'description' => "الرقم {$normalized} مستخدم مع شخص آخر.",
                    'severity'    => 'warning',
                    'alertable_type' => Person::class,
                    'alertable_id'   => $person->id,
                ]);
            }
        }

        return response()->json($person->load('phones'), 201);
    }

    public function show(Person $person): JsonResponse
    {
        $person->load(['phones', 'reports.shop', 'visits.shop', 'watchlists', 'blacklists', 'riskScore']);
        return response()->json(['data' => $person]);
    }

    public function timeline(Person $person): JsonResponse
    {
        $reports = $person->reports()->with(['shop', 'goldItems'])->latest()->get();
        $visits  = $person->visits()->with('shop')->latest('visited_at')->get();
        $alerts  = \App\Models\Alert::where(function ($query) use ($person, $reports) {
                $query->where(function ($personQuery) use ($person) {
                    $personQuery->where('alertable_type', Person::class)
                        ->where('alertable_id', $person->id);
                })
                ->orWhereIn('triggered_by_report_id', $reports->pluck('id'));
            })
            ->latest()
            ->get();

        $timeline = collect([
            ...$reports->map(fn($r) => [
                'type'       => 'report',
                'date'       => $r->created_at,
                'title'      => "بلاغ من {$r->shop->name}",
                'risk_level' => $r->risk_level,
                'id'         => $r->id,
            ]),
            ...$visits->map(fn($v) => [
                'type'  => 'visit',
                'date'  => $v->visited_at,
                'title' => "زيارة {$v->shop->name}",
                'id'    => $v->id,
            ]),
            ...$alerts->map(fn($a) => [
                'type'     => 'alert',
                'date'     => $a->created_at,
                'title'    => $a->title,
                'severity' => $a->severity,
                'id'       => $a->id,
            ]),
        ])->sortByDesc('date')->values();

        return response()->json($timeline);
    }

    public function search(Request $request): JsonResponse
    {
        $query = $request->q;
        if (strlen($query) < 2) {
            return response()->json([]);
        }

        $persons = Person::with('phones')
            ->where('full_name', 'like', "%{$query}%")
            ->orWhere('national_id', $query)
            ->orWhereHas('phones', fn($p) => $p->where('phone_normalized', 'like', "%{$query}%"))
            ->limit(10)
            ->get();

        return response()->json($persons);
    }

    public function update(Request $request, Person $person): JsonResponse
    {
        $validated = $request->validate([
            'full_name'      => 'sometimes|string|max:255',
            'father_name'    => 'nullable|string',
            'mother_name'    => 'nullable|string',
            'national_id'    => 'nullable|string|max:20',
            'birth_date'     => 'nullable|date',
            'birth_place'    => 'nullable|string|max:255',
            'registry_office' => 'nullable|string|max:255',
            'registry_number' => 'nullable|string|max:255',
            'gender'         => 'nullable|string|max:50',
            'face_color'     => 'nullable|string|max:50',
            'eye_color'      => 'nullable|string|max:50',
            'distinctive_marks' => 'nullable|string|max:255',
            'issue_date'     => 'nullable|date',
            'address'        => 'nullable|string',
            'security_notes' => 'nullable|string',
        ]);

        if (isset($validated['full_name'])) {
            $validated['name_normalized'] = $this->duplicateService->normalizeName($validated['full_name']);
        }

        $person->update($validated);
        return response()->json($person);
    }
    public function destroy(Request $request, Person $person): JsonResponse
    {
        abort_unless($request->user()->hasRole(['supervisor', 'police']), 403, 'غير مصرح لك بحذف بيانات الشخص.');
        $person->delete();
        return response()->json(['message' => 'تم حذف بيانات الشخص بنجاح.']);
    }
}
