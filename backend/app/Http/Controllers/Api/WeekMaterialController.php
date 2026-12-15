<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CourseModule;
use App\Models\Material;
use App\Models\ModuleWeek;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class WeekMaterialController extends Controller
{
    public function storeWeek(Request $request, $moduleId)
    {
        $this->authorizeStaff($request);

        $module = CourseModule::findOrFail($moduleId);

        $validated = $request->validate([
            'week_number' => ['required', 'integer', 'min:1', 'max:20'],
            'topic_title' => ['required', 'string', 'max:255'],
            'summary' => ['nullable', 'string'],
        ]);

        $week = $module->weeks()->create($validated);

        return response()->json($week->load('materials'), 201);
    }

    public function storeMaterial(Request $request, $weekId)
    {
        $this->authorizeStaff($request);

        $week = ModuleWeek::findOrFail($weekId);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'type' => ['required', 'in:pdf,slides,code,video_link'],
            'file' => ['nullable', 'file', 'max:20480'], // up to 20MB
            'external_url' => ['nullable', 'url', 'max:500'],
        ]);

        $filePath = null;
        if ($request->hasFile('file')) {
            $filePath = $request->file('file')->store('materials', 'public');
        }

        $material = $week->materials()->create([
            'title' => $validated['title'],
            'type' => $validated['type'],
            'file_path' => $filePath ? Storage::url($filePath) : null,
            'external_url' => $validated['external_url'] ?? null,
        ]);

        return response()->json($material, 201);
    }

    public function destroyMaterial(Request $request, $materialId)
    {
        $this->authorizeStaff($request);

        $material = Material::findOrFail($materialId);
        $material->delete();

        return response()->json(['message' => 'Material removed.']);
    }

    private function authorizeStaff(Request $request): void
    {
        if (! in_array($request->user()->role, ['lecturer', 'admin'], true)) {
            abort(403, 'Only lecturers or administrators can manage module content.');
        }
    }
}