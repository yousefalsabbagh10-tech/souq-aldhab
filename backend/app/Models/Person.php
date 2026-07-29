<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Person extends Model
{
    use HasFactory, SoftDeletes, LogsActivity;

    protected $table = 'persons';

    protected $fillable = [
        'full_name', 'father_name', 'mother_name',
        'national_id', 'birth_date', 'birth_place',
        'registry_office', 'registry_number', 'gender',
        'face_color', 'eye_color', 'distinctive_marks',
        'issue_date', 'address',
        'id_image_path', 'person_image_path', 'fingerprint_path',
        'risk_score', 'risk_level', 'total_visits', 'total_reports',
        'last_seen_at', 'is_blacklisted', 'is_watchlisted',
        'security_notes', 'name_soundex', 'name_normalized',
    ];

    protected $casts = [
        'birth_date'      => 'date',
        'issue_date'      => 'date',
        'last_seen_at'    => 'datetime',
        'is_blacklisted'  => 'boolean',
        'is_watchlisted'  => 'boolean',
    ];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()->logAll()->logOnlyDirty();
    }

    // Relations
    public function phones(): HasMany
    {
        return $this->hasMany(PersonPhone::class);
    }

    public function reports(): HasMany
    {
        return $this->hasMany(Report::class);
    }

    public function visits(): HasMany
    {
        return $this->hasMany(PersonVisit::class);
    }

    public function watchlists(): HasMany
    {
        return $this->hasMany(Watchlist::class);
    }

    public function blacklists(): HasMany
    {
        return $this->hasMany(Blacklist::class);
    }

    public function alerts()
    {
        return $this->morphMany(Alert::class, 'alertable');
    }

    public function riskScore()
    {
        return $this->morphOne(RiskScore::class, 'scorable');
    }

    public function investigations()
    {
        return $this->belongsToMany(Investigation::class, 'investigation_person')
                    ->withPivot('role')
                    ->withTimestamps();
    }

    // Helpers
    public function getRiskLevelColorAttribute(): string
    {
        return match($this->risk_level) {
            'low'    => 'green',
            'medium' => 'yellow',
            'high'   => 'red',
            default  => 'gray',
        };
    }

    public function getPrimaryPhoneAttribute(): ?string
    {
        return $this->phones()->where('is_primary', true)->value('phone_normalized');
    }
}
