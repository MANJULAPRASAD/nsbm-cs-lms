<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Assignment;
use App\Models\CourseModule;
use App\Models\Submission;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AssignmentController extends Controller
{
    public function store(Request $request, $moduleId)
    {
        if (! in_array($request->user()->role, ['lecturer', 'admin'], true)) {
            abort(403, 'Only lecturers or administrators can create assignments.');
        }

        $module = CourseModule::findOrFail($moduleId);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'instructions' => ['required', 'string'],
            'due_date' => ['required', 'date'],
            'max_marks' => ['nullable', 'integer', 'min:1', 'max:1000'],
        ]);

        $assignment = $module->assignments()->create([
            'title' => $validated['title'],
            'instructions' => $validated['instructions'],
            'due_date' => $validated['due_date'],
            'max_marks' => $validated['max_marks'] ?? 100,
        ]);

        return response()->json($assignment->load('submissions'), 201);
    }

    public function submit(Request $request, $assignmentId)
    {
        $assignment = Assignment::findOrFail($assignmentId);

        $validated = $request->validate([
            'file' => ['required', 'file', 'max:20480'],
            'student_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $storedPath = $request->file('file')->store('submissions', 'public');

        $submission = Submission::updateOrCreate(
            [
                'assignment_id' => $assignment->id,
                'student_id' => $request->user()->id,
            ],
            [
                'file_path' => Storage::url($storedPath),
                'student_note' => $validated['student_note'] ?? null,
                'submitted_at' => now(),
            ]
        );

        return response()->json($submission->load('student:id,name,student_index'), 201);
    }

    public function grade(Request $request, $submissionId)
    {
        if (! in_array($request->user()->role, ['lecturer', 'admin'], true)) {
            abort(403, 'Only lecturers or administrators can grade submissions.');
        }

        $submission = Submission::with('assignment')->findOrFail($submissionId);

        $validated = $request->validate([
            'marks_awarded' => ['required', 'integer', 'min:0', 'max:' . $submission->assignment->max_marks],
            'lecturer_feedback' => ['nullable', 'string', 'max:2000'],
        ]);

        $submission->update($validated);

        return response()->json($submission->load('student:id,name,student_index'));
    }
}