<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Assignment;
use App\Models\CourseModule;
use App\Models\QuizAttempt;
use App\Models\Submission;
use Illuminate\Http\Request;

class GradebookController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $now = now();

        $assignments = Assignment::with('module:id,code,title,semester')
            ->orderBy('due_date', 'asc')
            ->get();

        $submissionsByAssignment = Submission::where('student_id', $user->id)
            ->get()
            ->keyBy('assignment_id');

        $quizAttempts = QuizAttempt::with('quiz.module:id,code,title,semester')
            ->where('student_id', $user->id)
            ->latest('submitted_at')
            ->get();

        $assignmentRows = $assignments->map(function ($assignment) use ($submissionsByAssignment, $now) {
            $sub = $submissionsByAssignment->get($assignment->id);
            $isSubmitted = !is_null($sub);
            $isGraded = $isSubmitted && !is_null($sub->marks_awarded);
            $isPastDue = $assignment->due_date && $assignment->due_date->isPast();

            return [
                'id' => $assignment->id,
                'title' => $assignment->title,
                'due_date' => $assignment->due_date,
                'max_marks' => $assignment->max_marks,
                'module' => $assignment->module,
                'status' => $isGraded
                    ? 'graded'
                    : ($isSubmitted ? 'submitted' : ($isPastDue ? 'overdue' : 'upcoming')),
                'marks_awarded' => $sub?->marks_awarded,
                'lecturer_feedback' => $sub?->lecturer_feedback,
                'submitted_at' => $sub?->submitted_at,
            ];
        });

        $upcomingDeadlines = $assignmentRows
            ->filter(fn ($row) => $row['status'] === 'upcoming')
            ->values();

        $gradedAssignments = $assignmentRows->filter(fn ($row) => !is_null($row['marks_awarded']));
        $assignmentEarned = $gradedAssignments->sum('marks_awarded');
        $assignmentPossible = $gradedAssignments->sum('max_marks');

        $quizEarned = $quizAttempts->sum('score');
        $quizPossible = $quizAttempts->sum('total_marks');

        $totalEarned = $assignmentEarned + $quizEarned;
        $totalPossible = $assignmentPossible + $quizPossible;
        $overallPercentage = $totalPossible > 0
            ? round(($totalEarned / $totalPossible) * 100, 1)
            : null;

        return response()->json([
            'summary' => [
                'overall_percentage' => $overallPercentage,
                'total_earned' => $totalEarned,
                'total_possible' => $totalPossible,
                'upcoming_count' => $upcomingDeadlines->count(),
                'graded_assignments_count' => $gradedAssignments->count(),
                'quizzes_taken_count' => $quizAttempts->count(),
            ],
            'upcoming_deadlines' => $upcomingDeadlines,
            'assignments' => $assignmentRows,
            'quizzes' => $quizAttempts,
            'modules_count' => CourseModule::count(),
        ]);
    }
}