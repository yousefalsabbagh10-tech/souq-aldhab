<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OcrLog extends Model
{
    protected $fillable = [
        'user_id',
        'document_type',
        'image_path',
        'confidence',
        'success',
        'processing_time_ms',
        'engine_version',
        'error_message',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function result()
    {
        return $this->hasOne(OcrResult::class);
    }
}
