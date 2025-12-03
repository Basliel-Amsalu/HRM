<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index()
    {
        return User::where('organization_id', auth()->user()->organization_id)
            ->with('roles')->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'first_name' => 'required|string',
            'last_name' => 'required|string',
            'email' => 'required|email|unique:users',
            'role' => 'required|string',
            'custom_data' => 'nullable|array',
        ]);

        $user = User::create([
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            'email' => $validated['email'],
            'password' => Hash::make('password123'), // Default password
            'organization_id' => auth()->user()->organization_id,
            'custom_data' => $validated['custom_data'] ?? [],
        ]);

        $user->syncRoles([$validated['role']]);

        return $user->load('roles');
    }

    public function destroy($id)
    {
        User::where('id', $id)->where('organization_id', auth()->user()->organization_id)->delete();
        return response()->json(['message' => 'User removed']);
    }
}
