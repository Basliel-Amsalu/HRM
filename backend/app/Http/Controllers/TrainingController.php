<?php
namespace App\Http\Controllers;
use App\Models\TrainingCourse;
use App\Models\TrainingEnrollment;
use Illuminate\Http\Request;
class TrainingController extends Controller {
    public function index() {
        return TrainingCourse::where('organization_id', auth()->user()->organization_id)->get();
    }
}
