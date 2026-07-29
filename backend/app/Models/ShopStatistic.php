<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ShopStatistic extends Model
{
    use HasFactory;

    protected $fillable = [
        'shop_id',
        'year',
        'month',
        'total_reports',
        'confirmed_reports',
        'false_reports',
        'pending_reports',
        'avg_risk_score',
        'unique_sellers',
        'trust_score',
        'peak_hour',
        'last_report_at',
    ];

    public function shop(): BelongsTo
    {
        return $this->belongsTo(Shop::class);
    }
}
