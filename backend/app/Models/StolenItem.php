<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StolenItem extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'item_code',
        'reported_by_shop_id',
        'reported_by_police_station_id',
        'reported_by_user_id',
        'related_person_id',
        'type',
        'weight',
        'karat',
        'description',
        'image_paths',
        'reported_at',
        'status',
        'risk_level',
        'location',
        'created_by',
    ];

    protected $casts = [
        'image_paths' => 'array',
        'reported_at' => 'datetime',
    ];

    public function reportedByShop(): BelongsTo
    {
        return $this->belongsTo(Shop::class, 'reported_by_shop_id');
    }

    public function reportedByPoliceStation(): BelongsTo
    {
        return $this->belongsTo(PoliceStation::class, 'reported_by_police_station_id');
    }

    public function reportedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reported_by_user_id');
    }

    public function relatedPerson(): BelongsTo
    {
        return $this->belongsTo(Person::class, 'related_person_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
