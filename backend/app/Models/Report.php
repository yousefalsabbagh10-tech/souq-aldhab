<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Report extends Model
{
    use HasFactory, SoftDeletes, LogsActivity;

    protected $fillable = [
        'report_number', 'shop_id', 'shop_employee_id', 'person_id',
        'created_by', 'suspicion_reasons', 'has_invoice', 'details',
        'risk_score', 'risk_level', 'status', 'qr_code', 'notes',
    ];

    protected $casts = [
        'suspicion_reasons' => 'array',
        'has_invoice'       => 'boolean',
    ];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()->logAll()->logOnlyDirty();
    }

    // Suspicion reasons constants
    const SUSPICION_NO_INVOICE      = 'no_invoice';
    const SUSPICION_SUSPICIOUS_BEH  = 'suspicious_behavior';
    const SUSPICION_LOW_PRICE       = 'low_price';
    const SUSPICION_CONTRADICTING   = 'contradicting_info';
    const SUSPICION_SIMILAR_GOLD    = 'similar_gold';
    const SUSPICION_REPEAT_SELLER   = 'repeat_seller';
    const SUSPICION_REFUSES_INFO    = 'refuses_info';

    // Relations
    public function shop(): BelongsTo
    {
        return $this->belongsTo(Shop::class);
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(ShopEmployee::class, 'shop_employee_id');
    }

    public function person(): BelongsTo
    {
        return $this->belongsTo(Person::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function images(): HasMany
    {
        return $this->hasMany(ReportImage::class);
    }

    public function goldItems(): HasMany
    {
        return $this->hasMany(GoldItem::class);
    }

    public function histories(): HasMany
    {
        return $this->hasMany(ReportHistory::class);
    }

    public function investigations()
    {
        return $this->belongsToMany(Investigation::class, 'investigation_report')->withTimestamps();
    }

    // Auto-generate report number
    protected static function boot(): void
    {
        parent::boot();
        static::creating(function (Report $report) {
            $year  = now()->year;
            $count = static::whereYear('created_at', $year)->count() + 1;
            $report->report_number = sprintf('RPT-%d-%04d', $year, $count);
            $report->qr_code       = 'QR-' . strtoupper(uniqid());
        });
    }

    // Helpers
    public function isHighRisk(): bool
    {
        return $this->risk_level === 'high';
    }

    public function isPending(): bool
    {
        return $this->status === 'pending';
    }
}
