<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Alert extends Model
{
    protected $fillable = [
        'type',
        'severity',
        'title',
        'description',
        'alertable_id',
        'alertable_type',
        'triggered_by_report_id',
        'is_read',
        'is_resolved',
        'resolved_at',
        'resolved_by',
        'resolution_notes',
        'metadata'
    ];

    protected $casts = [
        'metadata' => 'array',
        'is_resolved' => 'boolean',
        'is_read' => 'boolean',
        'resolved_at' => 'datetime',
    ];

    public function alertable(): MorphTo
    {
        return $this->morphTo();
    }

    public function triggeredByReport(): BelongsTo
    {
        return $this->belongsTo(Report::class, 'triggered_by_report_id');
    }

    public function resolver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'resolved_by');
    }
}
