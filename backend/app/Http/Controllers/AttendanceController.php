<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use Illuminate\Http\Request;
use Carbon\Carbon;

class AttendanceController extends Controller
{
    public function index(Request $request)
    {
        $query = Attendance::where('organization_id', auth()->user()->organization_id)
            ->with('user:id,first_name,last_name');

        if ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        if ($request->has('date')) {
            $query->whereDate('date', $request->date);
        }

        return $query->latest('date')->get();
    }

    public function clockIn(Request $request)
    {
        $today = Carbon::today()->toDateString();
        $user_id = auth()->id();

        $attendance = Attendance::firstOrCreate(
            [
                'organization_id' => auth()->user()->organization_id,
                'user_id' => $user_id,
                'date' => $today,
            ],
            [
                'clock_in' => now(),
                'status' => 'present',
            ]
        );

        return $attendance->load('user:id,first_name,last_name');
    }

    public function clockOut(Request $request)
    {
        $today = Carbon::today()->toDateString();
        $user_id = auth()->id();

        $attendance = Attendance::where('user_id', $user_id)
            ->where('date', $today)
            ->firstOrFail();

        $attendance->update(['clock_out' => now()]);

        return $attendance->load('user:id,first_name,last_name');
    }

    public function updatePolicy(Request $request)
    {
        $validated = $request->validate([
            'type' => 'required|in:fixed,flexible,hourly',
        ]);

        $organization = auth()->user()->organization()->firstOrFail();
        $settings = $organization->settings ?? [];
        $settings['attendancePolicy'] = array_merge(
            $settings['attendancePolicy'] ?? [],
            ['type' => $validated['type']]
        );

        $organization->update(['settings' => $settings]);

        return $organization;
    }
}
