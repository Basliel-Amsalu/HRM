<?php
namespace App\Http\Controllers;
use App\Models\Organization;
use Illuminate\Http\Request;
class OrganizationSettingsController extends Controller {
    public function update(Request $request) {
        $org = Organization::findOrFail(auth()->user()->organization_id);
        $org->update(['settings' => $request->all()]);
        return $org;
    }
}
