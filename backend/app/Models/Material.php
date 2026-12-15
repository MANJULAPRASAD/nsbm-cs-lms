<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Material extends Model
{
    protected $fillable = [
        'module_week_id',
        'title',
        'type',
        'file_path',
        'external_url',
    ];

    public function week()
    {
        return $this->belongsTo(ModuleWeek::class, 'module_week_id');
    }
}