<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ModuleWeek extends Model
{
    protected $fillable = [
        'course_module_id',
        'week_number',
        'topic_title',
        'summary',
    ];

    public function module()
    {
        return $this->belongsTo(CourseModule::class, 'course_module_id');
    }

    public function materials()
    {
        return $this->hasMany(Material::class);
    }
}