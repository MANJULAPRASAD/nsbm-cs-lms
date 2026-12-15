<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CourseModule;
use Illuminate\Http\Request;

class ModuleController extends Controller
{
    public function index(Request $request)
    {
        $query = CourseModule::with('lecturer:id,name,email')
            ->withCount(['weeks', 'assignments']);

        if ($request->filled('semester')) {
            $query->where('semester', (int) $request->semester);
        }

        if ($request->filled('search')) {
            $term = $request->search;
            $query->where(function ($q) use ($term) {
                $q->where('code', 'like', "%{$term}%")
                  ->orWhere('title', 'like', "%{$term}%");
            });
        }

        return response()->json($query->orderBy('code')->get());
    }

    public function show($id)
    {
        $module = CourseModule::with([
            'lecturer:id,name,email',
            'weeks.materials',
            'assignments.submissions.student:id,name,student_index',
            'discussions.author:id,name,role,student_index',
            'discussions.replies.author:id,name,role',
            'quizzes.creator:id,name',
            'quizzes.attempts.student:id,name,student_index',
            'announcements.author:id,name,role',
        ])->findOrFail($id);

        return response()->json($module);
    }
}