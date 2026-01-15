<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\SoftDeletes;

class Notice extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'organization_id',
        'author_id',
        'title',
        'content',
        'priority',
        'target_roles',
    ];

    protected $casts = [
        'target_roles' => 'array',
    ];

    public function author()
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function organization()
    {
        return $this->belongsTo(Organization::class);
    }
}
