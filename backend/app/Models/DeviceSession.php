<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DeviceSession extends Model
{
    protected $fillable = [
        'user_id',
        'device_fingerprint',
        'device_name',
        'ip_address',
        'user_agent',
        'platform',
        'last_active_at',
        'is_active',
        'is_trusted'
    ];

    protected $casts = [
        'last_active_at' => 'datetime',
        'is_active'      => 'boolean',
        'is_trusted'     => 'boolean'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
