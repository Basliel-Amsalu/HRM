<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
class TrainingCourse extends Model {
    use HasUuids;
    protected $fillable = ['organization_id', 'title', 'description', 'duration_minutes', 'provider'];
    protected $appends = ['duration', 'category', 'type'];

    public function getDurationAttribute() {
        return $this->duration_minutes;
    }

    public function getCategoryAttribute() {
        return $this->provider ?? 'Internal';
    }

    public function getTypeAttribute() {
        return 'video';
    }
}
