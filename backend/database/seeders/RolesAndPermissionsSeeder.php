<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'manage organization',
            'manage users',
            'manage hiring',
            'manage exams',
            'manage training',
            'manage attendance',
            'manage payroll',
            'manage projects',
            'manage notices',
            'view reports',
            'submit proposals',
            'submit complaints',
            'use chat',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'api']);
        }

        $rolePermissions = [
            'admin' => $permissions,
            'hr' => [
                'manage users',
                'manage hiring',
                'manage exams',
                'manage training',
                'manage attendance',
                'manage notices',
                'view reports',
                'use chat',
            ],
            'manager' => [
                'manage projects',
                'view reports',
                'submit proposals',
                'submit complaints',
                'use chat',
            ],
            'staff' => [
                'submit proposals',
                'submit complaints',
                'use chat',
            ],
            'intern' => [
                'submit complaints',
                'use chat',
            ],
            'applicant' => [],
        ];

        foreach ($rolePermissions as $role => $rolePermissionNames) {
            Role::firstOrCreate(['name' => $role, 'guard_name' => 'api'])
                ->syncPermissions($rolePermissionNames);
        }
    }
}
