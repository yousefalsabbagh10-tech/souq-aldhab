<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GoldItem extends Model
{
    protected $fillable = [
        'report_id',
        'type',
        'weight',
        'karat',
        'description',
        'image_path',
        'phash',
        'dhash',
        'ahash',
    ];

    public function report(): BelongsTo
    {
        return $this->belongsTo(Report::class);
    }
}
