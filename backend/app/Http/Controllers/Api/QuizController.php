<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CourseModule;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use Illuminate\Http\Request;

class QuizController extends Controller
{
    public function store(Request $request, CourseModule $module)
    {
        if (!in_array($request->user()->role, ['lecturer', 'admin'], true)) {
            return response()->json(['message' => 'Only lecturers or admins can create quizzes.'], 403);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'time_limit_minutes' => 'required|integer|min:1|max:180',
            'questions' => 'required|array|min:1',
            'questions.*.question' => 'required|string',
            'questions.*.options' => 'required|array|size:4',
            'questions.*.options.*' => 'required|string',
            'questions.*.correct_index' => 'required|integer|min:0|max:3',
            'questions.*.points' => 'required|integer|min:1|max:100',
        ]);

        $quiz = Quiz::create([
            'course_module_id' => $module->id,
            'created_by' => $request->user()->id,
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'time_limit_minutes' => $validated['time_limit_minutes'],
            'questions' => $validated['questions'],
        ]);

        $quiz->load('creator:id,name');

        return response()->json($quiz, 201);
    }

    public function attempt(Request $request, Quiz $quiz)
    {
        $validated = $request->validate([
            'answers' => 'required|array',
        ]);

        $questions = $quiz->questions ?? [];
        $score = 0;
        $totalMarks = 0;

        foreach ($questions as $index => $q) {
            $points = (int) ($q['points'] ?? 1);
            $totalMarks += $points;

            $selected = $validated['answers'][$index] ?? null;
            if (!is_null($selected) && (int) $selected === (int) ($q['correct_index'] ?? -1)) {
                $score += $points;
            }
        }

        $attempt = QuizAttempt::updateOrCreate(
            [
                'quiz_id' => $quiz->id,
                'student_id' => $request->user()->id,
            ],
            [
                'answers' => $validated['answers'],
                'score' => $score,
                'total_marks' => $totalMarks,
                'submitted_at' => now(),
            ]
        );

        return response()->json($attempt, 201);
    }
}