<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class OrganizationController extends Controller
{
    public function index()
    {
        return Organization::with('users')->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $slug = Str::slug($validated['name']);

        $org = Organization::create([
            'name' => $validated['name'],
            'slug' => Organization::where('slug', $slug)->exists()
                ? $slug . '-' . Str::lower(Str::random(6))
                : $slug,
            'settings' => [
                'customEmployeeFields' => [],
                'workflowTemplates' => [],
                'attendancePolicy' => ['type' => 'flexible'],
                'theme' => 'dark',
            ],
        ]);

        if (auth()->check()) {
            auth()->user()->update(['organization_id' => $org->id]);
            setPermissionsTeamId($org->id);
            auth()->user()->syncRoles(['admin']);
        }

        return $org;
    }

    public function show(?string $id = null)
    {
        $organization = auth()->user()->organization()->with('users')->firstOrFail();

        abort_if($id && $organization->id !== $id, 403);

        return $organization;
    }

    public function update(Request $request, ?string $id = null)
    {
        $org = auth()->user()->organization()->firstOrFail();

        abort_if($id && $org->id !== $id, 403);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'settings' => 'sometimes|required|array',
        ]);

        $org->update($validated);

        return $org->fresh('users');
    }
}
