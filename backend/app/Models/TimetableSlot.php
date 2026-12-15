<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TimetableSlot extends Model
{
    use HasFactory;

    protected $fillable = [
        'course_module_id',
        'created_by',
        'batch',
        'semester',
        'day_of_week',
        'start_time',
        'end_time',
        'session_type',
        'venue',
    ];

    public function module()
    {
        return $this->belongsTo(CourseModule::class, 'course_module_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}