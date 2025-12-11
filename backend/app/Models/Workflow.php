<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Workflow extends Model
{
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'user_id',
        'type',
        'current_stage',
        'template_id',
        'metadata',
    ];

    protected $casts = [
        'metadata' => 'array',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function organization()
    {
        return $this->belongsTo(Organization::class);
    }

    public function histories()
    {
        return $this->hasMany(WorkflowHistory::class)->orderBy('created_at', 'desc');
    }
}
