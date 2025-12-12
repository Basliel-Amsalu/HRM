<?php

namespace App\Http\Controllers;

use App\Models\Workflow;
use App\Models\WorkflowHistory;
use Illuminate\Http\Request;

class WorkflowController extends Controller
{
    public function index()
    {
        return Workflow::where('organization_id', auth()->user()->organization_id)
            ->with('user', 'histories')->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'required|uuid',
            'template_id' => 'nullable|string',
            'current_stage' => 'required|string',
            'type' => 'nullable|string',
        ]);

        $workflow = Workflow::create([
            'organization_id' => auth()->user()->organization_id,
            'user_id' => $validated['user_id'],
            'template_id' => $validated['template_id'] ?? null,
            'current_stage' => $validated['current_stage'],
            'type' => $validated['type'] ?? 'standard',
        ]);

        WorkflowHistory::create([
            'workflow_id' => $workflow->id,
            'from_stage' => null,
            'to_stage' => $validated['current_stage'],
            'actor_id' => auth()->id(),
            'notes' => 'Workflow initialized',
        ]);

        return $workflow->load('user', 'histories');
    }

    public function update(Request $request, $id)
    {
        $workflow = Workflow::where('id', $id)
            ->where('organization_id', auth()->user()->organization_id)->firstOrFail();

        $validated = $request->validate([
            'current_stage' => 'required|string'
        ]);

        WorkflowHistory::create([
            'workflow_id' => $workflow->id,
            'from_stage' => $workflow->current_stage,
            'to_stage' => $validated['current_stage'],
            'actor_id' => auth()->id(),
        ]);

        $workflow->update(['current_stage' => $validated['current_stage']]);

        // Auto-promotion logic could go here based on stage

        return $workflow->load('user', 'histories');
    }
}
