<?php
namespace App\Http\Controllers;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Attendance;
class ReportController extends Controller {
    public function getDashboardStats() {
        $orgId = auth()->user()->organization_id;
        return [
            'total_employees' => User::where('organization_id', $orgId)->count(),
            'present_today' => Attendance::where('organization_id', $orgId)->whereDate('date', today())->where('status', 'present')->count(),
        ];
    }
}
