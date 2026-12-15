<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AttendanceRecord;
use App\Models\AttendanceSession;
use App\Models\CourseModule;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AttendanceController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $isStaff = in_array($user->role, ['lecturer', 'admin'], true);

        $modules = CourseModule::orderBy('code')->get(['id', 'code', 'title', 'semester']);

        $sessions = AttendanceSession::with([
            'module:id,code,title,semester',
            'creator:id,name',
            'records.student:id,name,student_index,batch',
        ])
            ->orderByDesc('session_date')
            ->orderByDesc('id')
            ->get();

        $students = $isStaff
            ? User::where('role', 'student')
                ->orderBy('student_index')
                ->get(['id', 'name', 'email', 'student_index', 'batch'])
            : collect();

        $moduleStats = $modules->map(function ($mod) use ($sessions, $user, $isStaff) {
            $modSessions = $sessions->where('course_module_id', $mod->id);
            $sessionCount = $modSessions->count();

            if ($isStaff) {
                $totalRecords = $modSessions->sum(fn ($s) => $s->records->count());
                $attendedRecords = $modSessions->sum(
                    fn ($s) => $s->records->whereIn('status', ['present', 'late'])->count()
                );
                $percentage = $totalRecords > 0
                    ? round(($attendedRecords / $totalRecords) * 100, 1)
                    : null;

                return [
                    'module' => $mod,
                    'sessions_count' => $sessionCount,
                    'present_count' => $modSessions->sum(fn ($s) => $s->records->where('status', 'present')->count()),
                    'late_count' => $modSessions->sum(fn ($s) => $s->records->where('status', 'late')->count()),
                    'absent_count' => $modSessions->sum(fn ($s) => $s->records->where('status', 'absent')->count()),
                    'percentage' => $percentage,
                ];
            }

            $present = 0;
            $late = 0;
            $absent = 0;

            foreach ($modSessions as $session) {
                $rec = $session->records->firstWhere('student_id', $user->id);
                $status = $rec?->status ?? 'absent';
                if ($status === 'present') $present++;
                elseif ($status === 'late') $late++;
                else $absent++;
            }

            $attended = $present + $late;
            $percentage = $sessionCount > 0
                ? round(($attended / $sessionCount) * 100, 1)
                : null;

            return [
                'module' => $mod,
                'sessions_count' => $sessionCount,
                'present_count' => $present,
                'late_count' => $late,
                'absent_count' => $absent,
                'percentage' => $percentage,
            ];
        });

        $overallSessions = $sessions->count();
        $overallPercentage = null;

        if (!$isStaff && $overallSessions > 0) {
            $attendedTotal = 0;
            foreach ($sessions as $session) {
                $rec = $session->records->firstWhere('student_id', $user->id);
                if ($rec && in_array($rec->status, ['present', 'late'], true)) {
                    $attendedTotal++;
                }
            }
            $overallPercentage = round(($attendedTotal / $overallSessions) * 100, 1);
        } elseif ($isStaff) {
            $allRecs = $sessions->flatMap->records;
            if ($allRecs->count() > 0) {
                $attendedAll = $allRecs->whereIn('status', ['present', 'late'])->count();
                $overallPercentage = round(($attendedAll / $allRecs->count()) * 100, 1);
            }
        }

        $formattedSessions = $sessions->map(function ($session) use ($user, $isStaff) {
            $myRecord = !$isStaff
                ? $session->records->firstWhere('student_id', $user->id)
                : null;

            return [
                'id' => $session->id,
                'course_module_id' => $session->course_module_id,
                'module' => $session->module,
                'creator' => $session->creator,
                'batch' => $session->batch,
                'session_date' => $session->session_date->format('Y-m-d'),
                'session_type' => $session->session_type,
                'topic' => $session->topic,
                'my_status' => $myRecord?->status ?? 'absent',
                'records' => $session->records,
            ];
        })->values();

        return response()->json([
            'summary' => [
                'overall_percentage' => $overallPercentage,
                'total_sessions' => $overallSessions,
                'modules_tracked' => $modules->count(),
            ],
            'module_stats' => $moduleStats,
            'sessions' => $formattedSessions,
            'students' => $students,
            'modules' => $modules,
        ]);
    }

    public function store(Request $request)
    {
        if (!in_array($request->user()->role, ['lecturer', 'admin'], true)) {
            return response()->json(['message' => 'Only lecturers or admins can log attendance.'], 403);
        }

        $validated = $request->validate([
            'course_module_id' => 'required|exists:course_modules,id',
            'batch' => 'required|string|max:32',
            'session_date' => 'required|date',
            'session_type' => 'required|in:lecture,tutorial,lab',
            'topic' => 'required|string|max:255',
            'records' => 'required|array|min:1',
            'records.*.student_id' => 'required|exists:users,id',
            'records.*.status' => 'required|in:present,late,absent',
        ]);

        $session = DB::transaction(function () use ($request, $validated) {
            $session = AttendanceSession::create([
                'course_module_id' => $validated['course_module_id'],
                'created_by' => $request->user()->id,
                'batch' => $validated['batch'],
                'session_date' => $validated['session_date'],
                'session_type' => $validated['session_type'],
                'topic' => $validated['topic'],
            ]);

            foreach ($validated['records'] as $entry) {
                AttendanceRecord::updateOrCreate(
                    [
                        'attendance_session_id' => $session->id,
                        'student_id' => $entry['student_id'],
                    ],
                    [
                        'status' => $entry['status'],
                    ]
                );
            }

            return $session;
        });

        $session->load([
            'module:id,code,title,semester',
            'creator:id,name',
            'records.student:id,name,student_index,batch',
        ]);

        return response()->json($session, 201);
    }
}