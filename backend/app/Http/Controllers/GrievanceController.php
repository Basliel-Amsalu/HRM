<?php
namespace App\Http\Controllers;
use App\Models\Grievance;
use Illuminate\Http\Request;
class GrievanceController extends Controller {
    public function index() {
        return Grievance::where('organization_id', auth()->user()->organization_id)
            ->with('user:id,first_name,last_name')->latest()->get();
    }
    public function store(Request $request) {
        $validated = $request->validate([
            'subject' => 'required|string|max:255',
            'description' => 'required|string',
            'priority' => 'nullable|string'
        ]);
        $grievance = Grievance::create([
            'organization_id' => auth()->user()->organization_id,
            'user_id' => auth()->id(),
            'subject' => $validated['subject'],
            'description' => $validated['description'],
            'priority' => $validated['priority'] ?? 'normal',
        ]);
        return $grievance->load('user:id,first_name,last_name');
    }
}
