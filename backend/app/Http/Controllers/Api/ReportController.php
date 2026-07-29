<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Report;
use App\Models\PersonVisit;
use App\Models\ReportHistory;
use App\Services\AlertRuleEngineService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ReportController extends Controller
{
    public function __construct(
        private \App\Services\RiskScoringService $riskService,
        private AlertRuleEngineService $alertService,
        private \App\Services\GoldSimilarityService $similarityService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $reports = Report::with(['shop', 'person', 'creator', 'goldItems'])
            ->when($request->status,     fn($q, $s) => $q->where('status', $s))
            ->when($request->risk_level, fn($q, $r) => $q->where('risk_level', $r))
            ->when($request->shop_id,    fn($q, $id) => $q->where('shop_id', $id))
            ->when($request->date_from,  fn($q, $d) => $q->whereDate('created_at', '>=', $d))
            ->when($request->date_to,    fn($q, $d) => $q->whereDate('created_at', '<=', $d))
            ->latest()
            ->paginate($request->per_page ?? 20);

        return response()->json($reports);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'shop_id'           => 'sometimes|exists:shops,id', // Optional if user is tied to a shop
            'person_id'         => 'nullable|exists:persons,id',
            'person_data'       => 'nullable|array', // For inline creation
            'person_data.full_name' => 'required_with:person_data|string',
            'person_data.national_id'=> 'nullable|string',
            'person_data.father_name' => 'nullable|string',
            'person_data.mother_name' => 'nullable|string',
            'person_data.birth_date' => 'nullable|date',
            'person_data.birth_place' => 'nullable|string',
            'person_data.registry_office' => 'nullable|string',
            'person_data.registry_number' => 'nullable|string',
            'person_data.gender' => 'nullable|string',
            'person_data.face_color' => 'nullable|string',
            'person_data.eye_color' => 'nullable|string',
            'person_data.distinctive_marks' => 'nullable|string',
            'person_data.issue_date' => 'nullable|date',
            'person_data.address' => 'nullable|string',
            'person_data.phone' => 'nullable|string',
            'suspicion_reasons' => 'required|array|min:1',
            'suspicion_reasons.*'=> 'string',
            'has_invoice'       => 'boolean',
            'details'           => 'nullable|string',
            'notes'             => 'nullable|string',
            'gold_items'        => 'nullable|array',
            'gold_items.*.type'   => 'required|string',
            'gold_items.*.weight' => 'required|numeric',
            'gold_items.*.karat'  => 'required|string',
            'gold_items.*.description' => 'nullable|string',
            'gold_items.*.image_data' => 'nullable|string',
            'gold_items.*.image_path' => 'nullable|string',
            'gold_items.*.phash'  => 'nullable|string',
            'gold_items.*.dhash'  => 'nullable|string',
            'gold_items.*.ahash'  => 'nullable|string',
        ]);

        $user = $request->user();
        $shopId = $user->shop_id ?? $validated['shop_id'] ?? null;

        if (!$shopId) {
            return response()->json(['message' => 'يجب أن يكون المستخدم مرتبطاً بمحل ذهب.'], 403);
        }

        DB::beginTransaction();
        try {
            // 1. Inline Person Creation/Lookup
            $personId = $validated['person_id'] ?? null;
            if (!$personId && isset($validated['person_data'])) {
                $personData = array_filter(
                    $validated['person_data'],
                    fn ($value) => $value !== null && $value !== ''
                );

                if (!empty($personData['full_name'])) {
                    $personData['name_normalized'] = app(\App\Services\DuplicateDetectionService::class)
                        ->normalizeName($personData['full_name']);
                }

                if (!empty($personData['national_id'])) {
                    $person = \App\Models\Person::firstOrCreate(
                        ['national_id' => $personData['national_id']],
                        $personData
                    );
                } else {
                    $person = \App\Models\Person::firstOrCreate(
                        [
                            'name_normalized' => $personData['name_normalized'] ?? $personData['full_name'],
                            'father_name' => $personData['father_name'] ?? null,
                        ],
                        $personData
                    );
                }
                $personId = $person->id;
            }

            // 2. Intelligence: Check for similar gold items
            $similarItemsFound = false;
            if (isset($validated['gold_items'])) {
                foreach ($validated['gold_items'] as $item) {
                    if (!empty($item['phash'])) {
                        $matches = $this->similarityService->findSimilar(
                            $item['phash'], 
                            $item['dhash'] ?? '', 
                            $item['ahash'] ?? '',
                            $item['type'] ?? null,
                            $item['karat'] ?? null
                        );
                        if ($matches->isNotEmpty()) {
                            $similarItemsFound = true;
                            break;
                        }
                    }
                }
            }

            if ($similarItemsFound && !in_array('similar_gold', $validated['suspicion_reasons'])) {
                $validated['suspicion_reasons'][] = 'similar_gold';
            }

            // 3. Risk Calculation
            $personData = [];
            if ($personId) {
                $person = \App\Models\Person::find($personId);
                $personData = [
                    'reports_count'       => $person->total_reports,
                    'shops_visited'       => $person->visits()->distinct('shop_id')->count(),
                    'has_invoice_history' => $validated['has_invoice'],
                    'is_blacklisted'      => $person->is_blacklisted,
                    'previous_reports'    => $person->total_reports,
                    'similar_gold_found'  => $similarItemsFound,
                ];
            }

            $riskResult = $this->riskService->calculatePersonScore($personData);

            // 4. Create Report
            $report = Report::create([
                'shop_id'           => $shopId,
                'shop_employee_id'  => $user->employee?->id,
                'person_id'         => $personId,
                'created_by'        => $user->id,
                'suspicion_reasons' => $validated['suspicion_reasons'],
                'has_invoice'       => $validated['has_invoice'] ?? false,
                'details'           => $validated['details'] ?? null,
                'notes'             => $validated['notes'] ?? null,
                'risk_score'        => $riskResult['score'],
                'risk_level'        => $riskResult['level'],
            ]);

            // 5. Create Gold Items
            if (isset($validated['gold_items'])) {
                foreach ($validated['gold_items'] as $itemData) {
                    if (!empty($itemData['image_data'])) {
                        $itemData['image_path'] = $this->storeGoldItemImage($itemData['image_data']);
                    }

                    unset($itemData['image_data']);

                    $report->goldItems()->create($itemData);
                }
            }

            // 6. Record person visit & Update stats
            if ($personId && isset($person)) {
                $person->visits()->create([
                    'shop_id'    => $shopId,
                    'report_id'  => $report->id,
                    'visited_at' => now(),
                ]);

                \App\Models\Person::where('id', $personId)->increment('total_reports');
                \App\Models\Person::where('id', $personId)->update(['last_seen_at' => now()]);
            }

            // 7. Run Alert Engine Rules
            $this->alertService->process($report);

            // 8. Update shop stats
            \App\Models\Shop::where('id', $shopId)->increment('total_reports');

            DB::commit();

            return response()->json($report->load(['shop', 'person', 'images', 'goldItems']), 201);
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'حدث خطأ أثناء الحفظ.', 
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function show(Report $report): JsonResponse
    {
        $report->load(['shop', 'person.phones', 'images', 'goldItems', 'histories.changer', 'creator']);
        return response()->json($report);
    }

    private function storeGoldItemImage(string $imageData): ?string
    {
        if (!preg_match('/^data:image\/(png|jpe?g|webp);base64,(.+)$/i', $imageData, $matches)) {
            return null;
        }

        $extension = strtolower($matches[1]) === 'jpeg' ? 'jpg' : strtolower($matches[1]);
        $binary = base64_decode($matches[2], true);

        if ($binary === false) {
            return null;
        }

        $path = 'gold-items/' . Str::uuid() . '.' . $extension;
        Storage::disk('public')->put($path, $binary);

        return $path;
    }

    public function updateStatus(Request $request, Report $report): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,under_investigation,confirmed,false_report,closed',
            'notes'  => 'nullable|string',
        ]);

        $oldStatus = $report->status;
        $report->update(['status' => $validated['status']]);

        // Log status history
        ReportHistory::create([
            'report_id'   => $report->id,
            'changed_by'  => $request->user()->id,
            'from_status' => $oldStatus,
            'to_status'   => $validated['status'],
            'notes'       => $validated['notes'] ?? null,
        ]);

        // Update shop stats on confirmed/false
        if ($validated['status'] === 'confirmed') {
            \App\Models\Shop::where('id', $report->shop_id)->increment('confirmed_reports');
        } elseif ($validated['status'] === 'false_report') {
            \App\Models\Shop::where('id', $report->shop_id)->increment('false_reports');
        }

        return response()->json($report);
    }
    public function update(Request $request, Report $report): JsonResponse
    {
        $validated = $request->validate([
            'suspicion_reasons'   => 'sometimes|array',
            'suspicion_reasons.*' => 'string',
            'details'             => 'nullable|string',
            'notes'               => 'nullable|string',
            'has_invoice'         => 'sometimes|boolean',
        ]);

        $oldStatus = $report->status;
        $report->update($validated);

        ReportHistory::create([
            'report_id'   => $report->id,
            'changed_by'  => $request->user()->id,
            'from_status' => $oldStatus,
            'to_status'   => $report->status,
            'notes'       => 'تعديل بيانات البلاغ',
        ]);

        return response()->json($report);
    }

    public function destroy(Request $request, Report $report): JsonResponse
    {
        abort_unless($request->user()->hasRole(['supervisor', 'police']), 403, 'غير مصرح لك بحذف البلاغ.');
        DB::beginTransaction();
        try {
            $report->delete();
            DB::commit();
            return response()->json(['message' => 'تم حذف البلاغ بنجاح.']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'حدث خطأ أثناء الحذف.', 'error' => $e->getMessage()], 500);
        }
    }
}
