<?php

namespace App\Http\Controllers;

use App\Models\Project;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    public function index()
    {
        return Project::where('organization_id', auth()->user()->organization_id)
            ->latest()
            ->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'required|string',
            'lead_name' => 'required|string|max:255',
            'status' => 'nullable|in:active,proposal',
        ]);

        return Project::create([
            ...$validated,
            'organization_id' => auth()->user()->organization_id,
            'status' => $validated['status'] ?? 'proposal',
        ]);
    }

    public function update(Request $request, string $id)
    {
        $project = Project::where('organization_id', auth()->user()->organization_id)
            ->findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|required|string',
            'lead_name' => 'sometimes|required|string|max:255',
            'status' => 'sometimes|required|in:active,proposal',
        ]);

        $project->update($validated);

        return $project;
    }
}
