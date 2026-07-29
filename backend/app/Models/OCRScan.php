<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OCRScan extends Model
{
    use HasFactory;

    protected $table = 'ocr_scans';

    protected $fillable = [
        'user_id',
        'document_type',
        'image_path',
        'extracted_data',
        'match_status',
        'matched_person_id',
        'matched_report_id',
        'success',
        'confidence',
        'processing_time_ms',
        'engine_version',
        'error_message',
    ];

    protected $casts = [
        'extracted_data' => 'array',
        'success' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function matchedPerson(): BelongsTo
    {
        return $this->belongsTo(Person::class, 'matched_person_id');
    }

    public function matchedReport(): BelongsTo
    {
        return $this->belongsTo(Report::class, 'matched_report_id');
    }
}
