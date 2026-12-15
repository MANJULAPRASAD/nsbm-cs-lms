<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CourseModule extends Model
{
    protected $fillable = [
        'code',
        'title',
        'semester',
        'credits',
        'description',
        'lecturer_id',
    ];

    public function lecturer()
    {
        return $this->belongsTo(User::class, 'lecturer_id');
    }

    public function weeks()
    {
        return $this->hasMany(ModuleWeek::class)->orderBy('week_number');
    }

    public function assignments()
    {
        return $this->hasMany(Assignment::class)->orderBy('due_date');
    }

    public function announcements()
    {
        return $this->hasMany(Announcement::class)->latest();
    }
    public function discussions()
    {
        return $this->hasMany(ModuleDiscussion::class)
            ->orderByDesc('is_pinned')
            ->orderByDesc('created_at');
    }

    public function quizzes()
    {
        return $this->hasMany(Quiz::class)->latest();
    }
    public function timetableSlots()
    {
        return $this->hasMany(TimetableSlot::class);
    }

    public function attendanceSessions()
    {
        return $this->hasMany(AttendanceSession::class);
    }
    
}