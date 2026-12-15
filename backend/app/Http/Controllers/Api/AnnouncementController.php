<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use Illuminate\Http\Request;

class AnnouncementController extends Controller
{
    public function index()
    {
        $announcements = Announcement::with([
            'author:id,name,role',
            'module:id,code,title',
        ])->latest()->get();

        return response()->json($announcements);
    }

    public function store(Request $request)
    {
        if (! in_array($request->user()->role, ['lecturer', 'admin'], true)) {
            abort(403, 'Only lecturers or administrators can post announcements.');
        }

        $validated = $request->validate([
            'course_module_id' => ['nullable', 'exists:course_modules,id'],
            'title' => ['required', 'string', 'max:255'],
            'body' => ['required', 'string'],
        ]);

        $announcement = Announcement::create([
            'course_module_id' => $validated['course_module_id'] ?? null,
            'author_id' => $request->user()->id,
            'title' => $validated['title'],
            'body' => $validated['body'],
        ]);

        return response()->json($announcement->load(['author:id,name,role', 'module:id,code,title']), 201);
    }
}