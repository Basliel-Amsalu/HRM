<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Organization;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(RolesAndPermissionsSeeder::class);

        $org = Organization::firstOrCreate(
            ['slug' => 'demo-org'],
            [
                'name' => 'Demo Organization',
                'settings' => [
                    'theme' => 'dark',
                    'customEmployeeFields' => [],
                    'workflowTemplates' => [],
                    'attendancePolicy' => ['type' => 'flexible'],
                ],
            ]
        );

        $user = User::updateOrCreate(
            ['email' => 'admin@example.com'],
            [
                'first_name' => 'Admin',
                'last_name' => 'User',
                'password' => Hash::make('password'),
                'organization_id' => $org->id,
                'status' => 'active',
            ]
        );

        setPermissionsTeamId($org->id);
        $user->syncRoles(['admin']);
    }
}
