<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PersonPhone extends Model
{
    protected $fillable = [
        'person_id',
        'phone_raw',
        'phone_normalized',
        'is_primary',
        'notes'
    ];

    public function person(): BelongsTo
    {
        return $this->belongsTo(Person::class);
    }
}
