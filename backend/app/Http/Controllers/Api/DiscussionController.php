<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CourseModule;
use App\Models\DiscussionReply;
use App\Models\ModuleDiscussion;
use Illuminate\Http\Request;

class DiscussionController extends Controller
{
    public function store(Request $request, CourseModule $module)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'body' => 'required|string',
        ]);

        $discussion = ModuleDiscussion::create([
            'course_module_id' => $module->id,
            'user_id' => $request->user()->id,
            'title' => $validated['title'],
            'body' => $validated['body'],
        ]);

        $discussion->load(['author:id,name,role,student_index', 'replies.author:id,name,role']);

        return response()->json($discussion, 201);
    }

    public function reply(Request $request, ModuleDiscussion $discussion)
    {
        $validated = $request->validate([
            'body' => 'required|string',
        ]);

        $reply = DiscussionReply::create([
            'module_discussion_id' => $discussion->id,
            'user_id' => $request->user()->id,
            'body' => $validated['body'],
        ]);

        $reply->load('author:id,name,role');

        return response()->json($reply, 201);
    }

    public function toggleStatus(Request $request, ModuleDiscussion $discussion)
    {
        $validated = $request->validate([
            'is_pinned' => 'sometimes|boolean',
            'is_resolved' => 'sometimes|boolean',
        ]);

        $isStaff = in_array($request->user()->role, ['lecturer', 'admin'], true);
        if (!$isStaff && $request->user()->id !== $discussion->user_id) {
            return response()->json(['message' => 'Not authorized to update thread status.'], 403);
        }

        if (array_key_exists('is_pinned', $validated) && !$isStaff) {
            return response()->json(['message' => 'Only lecturers or admins can pin threads.'], 403);
        }

        $discussion->update($validated);
        $discussion->load(['author:id,name,role,student_index', 'replies.author:id,name,role']);

        return response()->json($discussion);
    }
}