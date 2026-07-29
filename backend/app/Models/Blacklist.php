<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Blacklist extends Model
{
    protected $fillable = [
        'person_id',
        'reason',
        'incident_date',
        'added_by',
        'is_active',
        'criminal_record_reference',
    ];

    public function person()
    {
        return $this->belongsTo(Person::class);
    }

    public function author()
    {
        return $this->belongsTo(User::class, 'added_by');
    }
}
