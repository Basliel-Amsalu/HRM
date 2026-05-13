<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Attendance extends Model
{
    use HasUuids;

    protected $appends = ['check_in', 'check_out', 'total_hours'];

    protected $fillable = [
        'organization_id',
        'user_id',
        'date',
        'clock_in',
        'clock_out',
        'status',
        'notes',
    ];

    protected $casts = [
        'date' => 'date',
        'clock_in' => 'datetime',
        'clock_out' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function organization()
    {
        return $this->belongsTo(Organization::class);
    }

    public function getCheckInAttribute()
    {
        return $this->clock_in?->toDateTimeString();
    }

    public function getCheckOutAttribute()
    {
        return $this->clock_out?->toDateTimeString();
    }

    public function getTotalHoursAttribute()
    {
        if (! $this->clock_in) {
            return 0;
        }

        $end = $this->clock_out ?? now();

        return round($this->clock_in->diffInMinutes($end) / 60, 2);
    }
}
