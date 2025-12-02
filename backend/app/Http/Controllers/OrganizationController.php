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

        $org = Organization::create([
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name']),
            'settings' => [
                'customFields' => [],
                'workflowTemplates' => []
            ],
        ]);

        if (auth()->check()) {
            auth()->user()->update(['organization_id' => $org->id]);
            auth()->user()->syncRoles(['admin']);
        }

        return $org;
    }

    public function show()
    {
        return auth()->user()->organization()->with('users')->first();
    }

    public function update(Request $request)
    {
        $org = auth()->user()->organization;
        $org->update($request->only(['name', 'settings']));
        return $org;
    }
}
