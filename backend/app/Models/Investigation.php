<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Investigation extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'case_number',
        'title',
        'description',
        'assigned_to',
        'created_by',
        'status',
        'priority',
        'opened_at',
        'closed_at',
        'conclusion',
    ];

    protected $casts = [
        'opened_at' => 'datetime',
        'closed_at' => 'datetime',
    ];

    public function assignedTo(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function reports(): BelongsToMany
    {
        return $this->belongsToMany(Report::class, 'investigation_report');
    }

    public function persons(): BelongsToMany
    {
        return $this->belongsToMany(Person::class, 'investigation_person')
            ->withPivot('role')
            ->withTimestamps();
    }

    // Scope: open investigations only
    public function scopeActive($query)
    {
        return $query->whereIn('status', ['open', 'in_progress']);
    }
}
