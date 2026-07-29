<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OcrResult extends Model
{
    protected $fillable = [
        'ocr_log_id',
        'report_id',
        'extracted_data',
        'applied_data',
        'was_reviewed',
    ];

    protected $casts = [
        'extracted_data' => 'array',
        'applied_data' => 'array',
        'was_reviewed' => 'boolean',
    ];

    public function log()
    {
        return $this->belongsTo(OcrLog::class, 'ocr_log_id');
    }

    public function report()
    {
        return $this->belongsTo(Report::class);
    }
}
