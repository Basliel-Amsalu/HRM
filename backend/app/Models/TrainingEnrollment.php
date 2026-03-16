<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
class TrainingEnrollment extends Model {
    use HasUuids;
    protected $fillable = ['training_course_id', 'user_id', 'status', 'progress_percent', 'completed_at'];
    protected $casts = ['completed_at' => 'datetime'];
    public function course() { return $this->belongsTo(TrainingCourse::class, 'training_course_id'); }
    public function user() { return $this->belongsTo(User::class); }
}
