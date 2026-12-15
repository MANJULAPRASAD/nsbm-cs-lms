<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CourseModule;
use App\Models\TimetableSlot;
use Illuminate\Http\Request;

class TimetableController extends Controller
{
    public function index(Request $request)
    {
        $batch = $request->query('batch', $request->user()->batch ?: '26.1');
        $semester = $request->query('semester');

        $query = TimetableSlot::with(['module:id,code,title,semester,credits', 'creator:id,name'])
            ->where('batch', $batch);

        if ($semester && $semester !== 'all') {
            $query->where('semester', (int) $semester);
        }

        $dayOrder = [
            'Monday' => 1,
            'Tuesday' => 2,
            'Wednesday' => 3,
            'Thursday' => 4,
            'Friday' => 5,
            'Saturday' => 6,
        ];

        $slots = $query->get()->sortBy(function ($slot) use ($dayOrder) {
            return sprintf(
                '%d-%s-%02d',
                $dayOrder[$slot->day_of_week] ?? 9,
                $slot->start_time,
                $slot->id
            );
        })->values();

        return response()->json([
            'batch' => $batch,
            'slots' => $slots,
            'modules' => CourseModule::orderBy('code')->get(['id', 'code', 'title', 'semester']),
        ]);
    }

    public function store(Request $request)
    {
        if (!in_array($request->user()->role, ['lecturer', 'admin'], true)) {
            return response()->json(['message' => 'Only lecturers or admins can add timetable slots.'], 403);
        }

        $validated = $request->validate([
            'course_module_id' => 'required|exists:course_modules,id',
            'batch' => 'required|string|max:32',
            'semester' => 'required|integer|in:1,2',
            'day_of_week' => 'required|in:Monday,Tuesday,Wednesday,Thursday,Friday,Saturday',
            'start_time' => 'required|string|max:10',
            'end_time' => 'required|string|max:10',
            'session_type' => 'required|in:lecture,tutorial,lab',
            'venue' => 'required|string|max:100',
        ]);

        $slot = TimetableSlot::create([
            ...$validated,
            'created_by' => $request->user()->id,
        ]);

        $slot->load(['module:id,code,title,semester,credits', 'creator:id,name']);

        return response()->json($slot, 201);
    }

    public function destroy(Request $request, TimetableSlot $timetable)
    {
        if (!in_array($request->user()->role, ['lecturer', 'admin'], true)) {
            return response()->json(['message' => 'Only lecturers or admins can delete timetable slots.'], 403);
        }

        $timetable->delete();

        return response()->json(['message' => 'Timetable slot removed.']);
    }
}