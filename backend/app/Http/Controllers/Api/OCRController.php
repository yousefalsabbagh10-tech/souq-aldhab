<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Person;
use App\Models\OcrLog;
use App\Models\OcrResult;
use App\Services\DuplicateDetectionService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

class OCRController extends Controller
{
    private string $ocrServiceUrl;

    public function __construct()
    {
        $this->ocrServiceUrl = config('services.ocr.url', 'http://127.0.0.1:8001');
    }

    public function idCard(Request $request): JsonResponse
    {
        return $this->processOcr($request, 'id-card', 'id_card');
    }

    public function invoice(Request $request): JsonResponse
    {
        return $this->processOcr($request, 'invoice', 'invoice');
    }

    public function gold(Request $request): JsonResponse
    {
        return $this->processOcr($request, 'gold', 'gold');
    }

    public function passport(Request $request): JsonResponse
    {
        return $this->processOcr($request, 'id-card', 'passport');
    }

    public function fieldScan(Request $request, DuplicateDetectionService $duplicateService): JsonResponse
    {
        $request->validate([
            'front_image'  => 'required|image|max:10240',
            'back_image'   => 'required|image|max:10240',
            'person_photo' => 'nullable|image|max:5120',
        ]);

        $frontImage = $request->file('front_image');
        $backImage = $request->file('back_image');
        $frontPath = Storage::disk('public')->putFile('id-cards', $frontImage);
        $backPath = Storage::disk('public')->putFile('id-cards', $backImage);
        $photoPath = $request->hasFile('person_photo')
            ? Storage::disk('public')->putFile('person-photos', $request->file('person_photo'))
            : null;

        $frontOcr = $this->callIdCardOcr($frontImage);
        $backOcr = $this->callIdCardOcr($backImage);

        // Check if OCR service is completely unavailable
        $ocrServiceAvailable = !empty($frontOcr) || !empty($backOcr) || 
            (isset($frontOcr['confidence']) || isset($backOcr['confidence']));

        $extracted = $this->mergeIdCardData($frontOcr, $backOcr);

        // If no data extracted and OCR service seems down, provide specific error
        if (empty($extracted['national_id']) && empty($extracted['full_name'])) {
            if (!$ocrServiceAvailable) {
                return response()->json([
                    'message' => 'خدمة قراءة البطاقة غير متاحة حالياً. يرجى التأكد من تشغيل خدمة OCR، أو إدخال البيانات يدوياً.',
                    'error_code' => 'OCR_SERVICE_UNAVAILABLE',
                    'extracted_data' => $extracted,
                ], 503);
            }
            
            return response()->json([
                'message' => 'تعذر استخراج بيانات كافية من البطاقة. يرجى إعادة التصوير بصورة أوضح، أو التأكد من أن البطاقة واضحة ومقروءة.',
                'error_code' => 'INSUFFICIENT_DATA',
                'extracted_data' => $extracted,
            ], 422);
        }

        $person = null;
        if (! empty($extracted['national_id'])) {
            $person = Person::where('national_id', $extracted['national_id'])->first();
        }

        if (! $person && ! empty($extracted['full_name'])) {
            $normalized = $duplicateService->normalizeName($extracted['full_name']);
            $person = Person::where('name_normalized', $normalized)
                ->when(! empty($extracted['father_name']), fn ($q) => $q->where('father_name', $extracted['father_name']))
                ->first();
        }

        $wasCreated = false;
        $payload = [
            'full_name' => $extracted['full_name'] ?: 'غير معروف - مسح ميداني ' . now()->format('Ymd-His'),
            'father_name' => $extracted['father_name'] ?? null,
            'mother_name' => $extracted['mother_name'] ?? null,
            'national_id' => $extracted['national_id'] ?? null,
            'birth_date' => $this->normalizeDate($extracted['birth_date'] ?? null),
            'birth_place' => $extracted['birth_place'] ?? null,
            'registry_office' => $extracted['registry_office'] ?? null,
            'registry_number' => $extracted['registry_number'] ?? null,
            'gender' => $extracted['gender'] ?? null,
            'face_color' => $extracted['face_color'] ?? null,
            'eye_color' => $extracted['eye_color'] ?? null,
            'distinctive_marks' => $extracted['distinctive_marks'] ?? null,
            'issue_date' => $this->normalizeDate($extracted['issue_date'] ?? null),
            'address' => $extracted['address'] ?? null,
            'id_image_path' => $frontPath,
            'person_image_path' => $photoPath,
            'name_normalized' => $duplicateService->normalizeName($extracted['full_name'] ?: ''),
            'last_seen_at' => now(),
        ];

        if (! $person) {
            $person = Person::create($payload);
            $wasCreated = true;
        } else {
            $updates = [
                'id_image_path' => $person->id_image_path ?: $frontPath,
                'person_image_path' => $person->person_image_path ?: $photoPath,
                'last_seen_at' => now(),
            ];

            foreach ([
                'full_name', 'father_name', 'mother_name', 'national_id',
                'birth_date', 'birth_place', 'registry_office', 'registry_number',
                'gender', 'face_color', 'eye_color', 'distinctive_marks',
                'issue_date', 'address', 'name_normalized',
            ] as $field) {
                if (empty($person->{$field}) && ! empty($payload[$field])) {
                    $updates[$field] = $payload[$field];
                }
            }

            $person->update($updates);
        }

        $person->load([
            'phones',
            'reports' => fn ($q) => $q->latest()->limit(8),
            'reports.shop',
            'blacklists' => fn ($q) => $q->where('is_active', true)->latest(),
            'watchlists' => fn ($q) => $q->where('is_active', true)->latest(),
        ])->loadCount('reports');

        $activeBlacklists = $person->blacklists;
        $activeWatchlists = $person->watchlists;
        $reportsCount = $person->reports_count ?? $person->reports()->count();

        $isBlacklisted = $person->is_blacklisted || $activeBlacklists->isNotEmpty();
        $isWatchlisted = $person->is_watchlisted || $activeWatchlists->isNotEmpty();
        $hasRecords = $isBlacklisted || $isWatchlisted || $reportsCount > 0;

        return response()->json([
            'status' => $wasCreated ? 'created' : 'matched',
            'message' => $wasCreated ? 'تم إنشاء سجل جديد تلقائياً من بيانات البطاقة.' : 'تم العثور على صاحب البطاقة في السجل.',
            'extracted_data' => $extracted,
            'confidence' => max((int) ($frontOcr['confidence'] ?? 0), (int) ($backOcr['confidence'] ?? 0)),
            'person' => [
                ...$person->toArray(),
                'reports_count' => $reportsCount,
                'total_reports' => $reportsCount,
                'is_blacklisted' => $isBlacklisted,
                'is_watchlisted' => $isWatchlisted,
                'person_image_path' => $person->person_image_path ? Storage::url($person->person_image_path) : null,
                'id_image_path' => $person->id_image_path ? Storage::url($person->id_image_path) : null,
                'id_back_image_path' => Storage::url($backPath),
            ],
            'security_summary' => [
                'has_records' => $hasRecords,
                'status_label' => $isBlacklisted ? 'مطلوب / عليه قيود' : ($hasRecords ? 'لديه سوابق أو بلاغات' : 'لا توجد قيود مسجلة'),
                'reports_count' => $reportsCount,
                'blacklists_count' => $activeBlacklists->count(),
                'watchlists_count' => $activeWatchlists->count(),
                'latest_reports' => $person->reports->map(fn ($report) => [
                    'id' => $report->id,
                    'report_number' => $report->report_number,
                    'status' => $report->status,
                    'risk_level' => $report->risk_level,
                    'shop_name' => $report->shop?->name,
                    'created_at' => $report->created_at,
                ])->values(),
                'blacklists' => $activeBlacklists->map(fn ($item) => [
                    'id' => $item->id,
                    'reason' => $item->reason,
                    'created_at' => $item->created_at,
                ])->values(),
                'watchlists' => $activeWatchlists->map(fn ($item) => [
                    'id' => $item->id,
                    'reason' => $item->reason,
                    'created_at' => $item->created_at,
                ])->values(),
            ],
        ], $wasCreated ? 201 : 200);
    }

    private function processOcr(Request $request, string $endpoint, string $docType): JsonResponse
    {
        @set_time_limit(120);
        @ini_set('max_execution_time', '120');

        $request->validate([
            'image' => 'required|image|max:10240', // 10MB max
        ]);

        $image = $request->file('image');
        $path  = Storage::disk('local')->put('ocr-temp', $image);
        $fullPath = Storage::disk('local')->path($path);

        // Log OCR attempt
        $log = OcrLog::create([
            'user_id'       => $request->user()->id,
            'document_type' => $docType,
            'image_path'    => $path,
            'success'       => false,
        ]);

        try {
            $start = microtime(true);

            // Call Python OCR Service
            $response = Http::timeout(90)
                ->attach('file', file_get_contents($fullPath), $image->getClientOriginalName())
                ->post("{$this->ocrServiceUrl}/api/ocr/{$endpoint}");

            $elapsed = (int) ((microtime(true) - $start) * 1000);

            if ($response->failed()) {
                $log->update(['success' => false, 'error_message' => 'OCR service unavailable']);
                return response()->json(['message' => 'خدمة OCR غير متاحة حالياً.'], 503);
            }

            $data = $response->json();
            $confidence = $data['confidence'] ?? 0;

            $log->update([
                'success'            => true,
                'confidence'         => $confidence,
                'processing_time_ms' => $elapsed,
            ]);

            // Save OCR result
            OcrResult::create([
                'ocr_log_id'     => $log->id,
                'extracted_data' => $data,
            ]);

            // Clean up temp file
            Storage::disk('local')->delete($path);

            return response()->json([
                'data'         => $data,
                'confidence'   => $confidence,
                'needs_review' => $confidence < 70,
                'log_id'       => $log->id,
            ]);

        } catch (\Exception $e) {
            $log->update(['success' => false, 'error_message' => $e->getMessage()]);
            Storage::disk('local')->delete($path);
            return response()->json(['message' => 'خطأ في معالجة الصورة.'], 500);
        }
    }

    private function callIdCardOcr($image): array
    {
        @set_time_limit(120);
        @ini_set('max_execution_time', '120');

        $path = Storage::disk('local')->put('ocr-temp', $image);
        $fullPath = Storage::disk('local')->path($path);

        try {
            $response = Http::timeout(90)
                ->attach('file', file_get_contents($fullPath), $image->getClientOriginalName())
                ->post("{$this->ocrServiceUrl}/api/ocr/id-card");

            if (!$response->successful()) {
                \Log::warning('OCR service returned error', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                    'url' => "{$this->ocrServiceUrl}/api/ocr/id-card",
                ]);
            }

            return $response->successful() ? ($response->json() ?: []) : [];
        } catch (\Throwable $e) {
            \Log::error('OCR service connection failed', [
                'error' => $e->getMessage(),
                'url' => "{$this->ocrServiceUrl}/api/ocr/id-card",
            ]);
            return [];
        } finally {
            Storage::disk('local')->delete($path);
        }
    }

    private function mergeIdCardData(array ...$results): array
    {
        $fields = [
            'full_name', 'father_name', 'mother_name', 'national_id',
            'birth_date', 'birth_place', 'registry_office', 'registry_number',
            'gender', 'face_color', 'eye_color', 'distinctive_marks',
            'issue_date', 'address',
        ];
        $merged = array_fill_keys($fields, null);
        $rawLines = [];

        foreach ($results as $result) {
            foreach ($fields as $field) {
                if (empty($merged[$field]) && ! empty($result[$field])) {
                    $merged[$field] = is_string($result[$field]) ? trim($result[$field]) : $result[$field];
                }
            }

            if (! empty($result['raw_lines']) && is_array($result['raw_lines'])) {
                $rawLines = [...$rawLines, ...$result['raw_lines']];
            }
        }

        $fullText = implode(' ', array_filter($rawLines));
        if (empty($merged['national_id']) && preg_match('/\b(\d{10,12})\b/u', $fullText, $match)) {
            $merged['national_id'] = $match[1];
        }

        $merged['raw_lines'] = array_values(array_unique($rawLines));

        return $merged;
    }

    private function normalizeDate(?string $value): ?string
    {
        if (! $value) {
            return null;
        }

        try {
            return \Carbon\Carbon::parse($value)->toDateString();
        } catch (\Throwable) {
            return null;
        }
    }
}
