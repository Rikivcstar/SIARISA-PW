<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\PermissionRegistrar;

return new class extends Migration
{
    public function up(): void
    {
        $tableNames = config('permission.table_names');
        $rolesTable = $tableNames['roles'] ?? 'roles';
        $modelRolesTable = $tableNames['model_has_roles'] ?? 'model_has_roles';
        $rolePivotKey = config('permission.column_names.role_pivot_key') ?: 'role_id';

        if (Schema::hasTable($rolesTable) && Schema::hasTable($modelRolesTable)) {
            $legacyRoles = DB::table($rolesTable)
                ->whereIn('name', ['mudir', 'pondok_leadership'])
                ->get(['id', 'guard_name']);

            foreach ($legacyRoles as $legacyRole) {
                $headmasterRole = DB::table($rolesTable)
                    ->where('name', 'headmaster')
                    ->where('guard_name', $legacyRole->guard_name)
                    ->first(['id']);

                if ($headmasterRole) {
                    DB::table($modelRolesTable)
                        ->where($rolePivotKey, $legacyRole->id)
                        ->get()
                        ->each(function ($assignment) use ($modelRolesTable, $rolePivotKey, $headmasterRole): void {
                            $attributes = (array) $assignment;
                            $attributes[$rolePivotKey] = $headmasterRole->id;
                            DB::table($modelRolesTable)->insertOrIgnore($attributes);
                        });
                }

                DB::table($rolesTable)->where('id', $legacyRole->id)->delete();
            }
        }

        if (Schema::hasTable('pkl_applications') && Schema::hasColumn('pkl_applications', 'placement_stage')) {
            DB::table('pkl_applications')
                ->whereIn('placement_stage', ['pending_mudir', 'pending_pondok_leadership'])
                ->update(['placement_stage' => 'pending_headmaster']);
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }

    public function down(): void
    {
        $rolesTable = config('permission.table_names.roles') ?? 'roles';

        if (! Schema::hasTable($rolesTable)) {
            return;
        }

        foreach (['mudir', 'pondok_leadership'] as $roleName) {
            DB::table($rolesTable)->insertOrIgnore([
                'name' => $roleName,
                'guard_name' => 'web',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
};
