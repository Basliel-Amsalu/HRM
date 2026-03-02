<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
class Grievance extends Model {
    use HasUuids;
    protected $fillable = ['organization_id', 'user_id', 'subject', 'description', 'status', 'priority'];
    public function user() { return $this->belongsTo(User::class); }
}
