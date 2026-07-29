<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Shop extends Model
{
    use HasFactory, SoftDeletes, LogsActivity;

    protected $fillable = [
        'name', 'owner_name', 'license_number', 'phone',
        'address', 'location_lat', 'location_lng',
        'license_status', 'trust_level', 'total_reports',
        'confirmed_reports', 'false_reports', 'trust_score',
        'is_active', 'notes',
    ];

    protected $casts = [
        'trust_score' => 'decimal:2',
        'is_active'   => 'boolean',
    ];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()->logAll()->logOnlyDirty();
    }

    // Relations
    public function employees(): HasMany
    {
        return $this->hasMany(ShopEmployee::class);
    }

    public function reports(): HasMany
    {
        return $this->hasMany(Report::class);
    }

    public function statistics(): HasMany
    {
        return $this->hasMany(ShopStatistic::class);
    }

    public function alerts()
    {
        return $this->morphMany(Alert::class, 'alertable');
    }

    public function riskScore()
    {
        return $this->morphOne(RiskScore::class, 'scorable');
    }

    // Helpers
    public function getTrustLevelColorAttribute(): string
    {
        return match($this->trust_level) {
            'trusted'  => 'green',
            'moderate' => 'yellow',
            'watch'    => 'red',
            default    => 'gray',
        };
    }
}
