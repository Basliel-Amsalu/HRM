<?php

namespace App\Http\Controllers;

use App\Models\PayrollRecord;
use Illuminate\Http\Request;

class PayrollController extends Controller
{
    public function index(Request $request)
    {
        $query = PayrollRecord::where('organization_id', auth()->user()->organization_id)
            ->with('user:id,first_name,last_name,email');

        if ($request->has('period_month')) {
            $query->where('period_month', $request->period_month);
        }

        return $query->latest('period_month')->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'required|uuid',
            'period_month' => 'required|string|size:7', // YYYY-MM
            'base_salary' => 'required|numeric|min:0',
            'allowances' => 'nullable|numeric|min:0',
            'deductions' => 'nullable|numeric|min:0',
        ]);

        $allowances = $validated['allowances'] ?? 0;
        $deductions = $validated['deductions'] ?? 0;
        $net_salary = $validated['base_salary'] + $allowances - $deductions;

        $payroll = PayrollRecord::updateOrCreate(
            [
                'organization_id' => auth()->user()->organization_id,
                'user_id' => $validated['user_id'],
                'period_month' => $validated['period_month'],
            ],
            [
                'base_salary' => $validated['base_salary'],
                'allowances' => $allowances,
                'deductions' => $deductions,
                'net_salary' => $net_salary,
                'status' => 'draft',
            ]
        );

        return $payroll->load('user:id,first_name,last_name');
    }

    public function updateStatus(Request $request, $id)
    {
        $payroll = PayrollRecord::where('id', $id)
            ->where('organization_id', auth()->user()->organization_id)
            ->firstOrFail();

        $validated = $request->validate([
            'status' => 'required|in:draft,approved,paid'
        ]);

        $payroll->update(['status' => $validated['status']]);

        return $payroll->load('user:id,first_name,last_name');
    }
}
