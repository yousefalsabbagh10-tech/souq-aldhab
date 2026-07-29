<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Watchlist extends Model
{
    protected $fillable = [
        'person_id',
        'reason',
        'risk_level',
        'added_by',
        'is_active',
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
