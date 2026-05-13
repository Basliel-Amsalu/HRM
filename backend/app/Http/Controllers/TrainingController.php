<?php
namespace App\Http\Controllers;
use App\Models\TrainingCourse;
use App\Models\TrainingEnrollment;
use Illuminate\Http\Request;
class TrainingController extends Controller {
    public function index() {
        return TrainingCourse::where('organization_id', auth()->user()->organization_id)->get();
    }
    public function store(Request $request) {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'duration' => 'nullable|integer|min:1',
            'duration_minutes' => 'nullable|integer|min:1',
            'category' => 'nullable|string|max:255',
            'type' => 'nullable|string|max:50',
        ]);

        return TrainingCourse::create([
            'organization_id' => auth()->user()->organization_id,
            'title' => $validated['title'],
            'description' => $validated['description'],
            'duration_minutes' => $validated['duration_minutes'] ?? $validated['duration'] ?? 30,
            'provider' => $validated['category'] ?? 'Internal',
        ]);
    }
    public function myEnrollments() {
        return TrainingEnrollment::where('user_id', auth()->id())->with('course')->get();
    }
    public function enroll(Request $request, $courseId) {
        $enrollment = TrainingEnrollment::firstOrCreate([
            'training_course_id' => $courseId,
            'user_id' => auth()->id(),
        ]);
        return $enrollment->load('course');
    }
    public function updateProgress(Request $request, $enrollmentId) {
        $enrollment = TrainingEnrollment::where('id', $enrollmentId)->where('user_id', auth()->id())->firstOrFail();
        $request->validate(['progress' => 'required|integer|min:0|max:100']);
        
        $data = ['progress_percent' => $request->progress];
        if ($request->progress == 100) {
            $data['status'] = 'completed';
            $data['completed_at'] = now();
        } else {
            $data['status'] = 'in-progress';
        }
        $enrollment->update($data);
        return $enrollment->load('course');
    }
}
