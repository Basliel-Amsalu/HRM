<?php
namespace App\Http\Controllers;
use App\Models\TrainingCourse;
use App\Models\TrainingEnrollment;
use Illuminate\Http\Request;
class TrainingController extends Controller {
    public function index() {
        return TrainingCourse::where('organization_id', auth()->user()->organization_id)->get();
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
