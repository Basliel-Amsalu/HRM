<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class PayrollRecord extends Model
{
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'user_id',
        'period_month',
        'base_salary',
        'allowances',
        'deductions',
        'net_salary',
        'status',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function organization()
    {
        return $this->belongsTo(Organization::class);
    }
}
