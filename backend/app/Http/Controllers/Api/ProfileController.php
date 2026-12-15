<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Assignment;
use App\Models\AttendanceSession;
use App\Models\QuizAttempt;
use App\Models\Submission;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rules\Password;

class ProfileController extends Controller
{
    public function show(Request $request)
    {
        $user = $request->user();

        // Academic summary metrics
        $gradedSubmissions = Submission::with('assignment:id,max_marks')
            ->where('student_id', $user->id)
            ->whereNotNull('marks_awarded')
            ->get();

        $asgEarned = $gradedSubmissions->sum('marks_awarded');
        $asgPossible = $gradedSubmissions->sum(fn ($s) => $s->assignment?->max_marks ?? 0);

        $quizAttempts = QuizAttempt::where('student_id', $user->id)->get();
        $quizEarned = $quizAttempts->sum('score');
        $quizPossible = $quizAttempts->sum('total_marks');

        $totalEarned = $asgEarned + $quizEarned;
        $totalPossible = $asgPossible + $quizPossible;
        $overallGrade = $totalPossible > 0
            ? round(($totalEarned / $totalPossible) * 100, 1)
            : null;

        // Attendance summary metric
        $sessions = AttendanceSession::with('records')->get();
        $totalSessions = $sessions->count();
        $attendancePercentage = null;

        if ($user->role === 'student' && $totalSessions > 0) {
            $attended = 0;
            foreach ($sessions as $session) {
                $rec = $session->records->firstWhere('student_id', $user->id);
                if ($rec && in_array($rec->status, ['present', 'late'], true)) {
                    $attended++;
                }
            }
            $attendancePercentage = round(($attended / $totalSessions) * 100, 1);
        }

        return response()->json([
            'user' => $user,
            'stats' => [
                'overall_grade' => $overallGrade,
                'attendance_percentage' => $attendancePercentage,
                'graded_assignments' => $gradedSubmissions->count(),
                'total_assignments' => Assignment::count(),
                'quizzes_completed' => $quizAttempts->count(),
            ],
        ]);
    }

    public function update(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:30',
            'bio' => 'nullable|string|max:1000',
            'github_url' => 'nullable|url|max:255',
            'linkedin_url' => 'nullable|url|max:255',
            'emergency_contact' => 'nullable|string|max:100',
            'avatar' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        if ($request->hasFile('avatar')) {
            if ($user->avatar_path) {
                $oldRelative = str_replace('/storage/', '', $user->avatar_path);
                Storage::disk('public')->delete($oldRelative);
            }
            $storedPath = $request->file('avatar')->store('avatars', 'public');
            $validated['avatar_path'] = '/storage/' . $storedPath;
        }

        unset($validated['avatar']);
        $user->update($validated);

        return response()->json([
            'message' => 'Profile updated successfully.',
            'user' => $user->fresh(),
        ]);
    }

    public function updatePassword(Request $request)
    {
        $validated = $request->validate([
            'current_password' => 'required|string',
            'password' => ['required', 'confirmed', Password::min(8)],
        ]);

        $user = $request->user();

        if (!Hash::check($validated['current_password'], $user->password)) {
            return response()->json([
                'message' => 'The current password you entered is incorrect.',
            ], 422);
        }

        $user->update([
            'password' => Hash::make($validated['password']),
        ]);

        return response()->json([
            'message' => 'Password changed successfully.',
        ]);
    }
}