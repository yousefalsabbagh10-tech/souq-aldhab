<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PersonVisit extends Model
{
    protected $fillable = [
        'person_id',
        'shop_id',
        'report_id',
        'visited_at'
    ];

    protected $casts = [
        'visited_at' => 'datetime'
    ];

    public function person()
    {
        return $this->belongsTo(Person::class);
    }

    public function shop()
    {
        return $this->belongsTo(Shop::class);
    }

    public function report()
    {
        return $this->belongsTo(Report::class);
    }
}
