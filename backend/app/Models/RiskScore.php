<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class RiskScore extends Model
{
    use HasFactory;

    protected $fillable = [
        'scorable_id',
        'scorable_type',
        'score',
        'level',
        'factors',
        'reports_count',
        'visits_count',
        'shops_visited',
        'has_invoice_history',
        'has_previous_reports',
        'has_night_activity',
    ];

    protected $casts = [
        'factors' => 'array',
        'has_invoice_history' => 'boolean',
        'has_previous_reports' => 'boolean',
        'has_night_activity' => 'boolean',
    ];

    public function scorable(): MorphTo
    {
        return $this->morphTo();
    }
}
