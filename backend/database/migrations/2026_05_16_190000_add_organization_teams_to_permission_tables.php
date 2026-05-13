<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('roles') && ! Schema::hasColumn('roles', 'organization_id')) {
            Schema::table('roles', function (Blueprint $table) {
                $table->uuid('organization_id')->nullable()->index();
            });
        }

        if (Schema::hasTable('model_has_roles') && ! Schema::hasColumn('model_has_roles', 'organization_id')) {
            Schema::table('model_has_roles', function (Blueprint $table) {
                $table->uuid('organization_id')->nullable()->index();
            });
        }

        if (Schema::hasTable('model_has_permissions') && ! Schema::hasColumn('model_has_permissions', 'organization_id')) {
            Schema::table('model_has_permissions', function (Blueprint $table) {
                $table->uuid('organization_id')->nullable()->index();
            });
        }
    }

    public function down(): void
    {
        foreach (['roles', 'model_has_roles', 'model_has_permissions'] as $tableName) {
            if (Schema::hasTable($tableName) && Schema::hasColumn($tableName, 'organization_id')) {
                Schema::table($tableName, function (Blueprint $table) {
                    $table->dropColumn('organization_id');
                });
            }
        }
    }
};
