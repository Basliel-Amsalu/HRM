<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class WorkflowHistory extends Model
{
    use HasUuids;

    protected $fillable = [
        'workflow_id',
        'from_stage',
        'to_stage',
        'actor_id',
        'actor_type',
        'notes',
    ];

    public function workflow()
    {
        return $this->belongsTo(Workflow::class);
    }
}
