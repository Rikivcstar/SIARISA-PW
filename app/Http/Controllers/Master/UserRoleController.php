<?php

declare(strict_types=1);

namespace App\Http\Controllers\Master;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Master\UpdateUserRolesRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class UserRoleController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless($request->user()?->hasRole('admin'), 403);

        $search = $request->string('search')->trim()->toString();

        $users = User::query()
            ->with('roles:id,name')
            ->when($search !== '', fn ($query) => $query->where(function ($query) use ($search): void {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            }))
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->getRoleNames()->values(),
                'is_current_user' => $user->is($request->user()),
            ]);

        return Inertia::render('master/users/index', [
            'users' => $users,
            'roles' => collect(UserRole::cases())->map(fn (UserRole $role): array => [
                'name' => $role->value,
                'label' => $role->label(),
            ])->values(),
            'filters' => ['search' => $search],
        ]);
    }

    public function update(UpdateUserRolesRequest $request, User $user): RedirectResponse
    {
        abort_unless($request->user()?->hasRole('admin'), 403);

        $newRoles = collect($request->validated('roles'))->unique()->sort()->values()->all();

        DB::transaction(function () use ($request, $user, $newRoles): void {
            $lockedUser = User::query()->lockForUpdate()->findOrFail($user->id);

            if ($lockedUser->is($request->user())) {
                throw ValidationException::withMessages([
                    'roles' => 'Role akun yang sedang Anda gunakan tidak dapat diubah dari sini.',
                ]);
            }

            $oldRoles = $lockedUser->getRoleNames()->sort()->values()->all();

            if (in_array('admin', $oldRoles, true) && ! in_array('admin', $newRoles, true)) {
                $adminRole = Role::query()->where('name', 'admin')->where('guard_name', 'web')->lockForUpdate()->firstOrFail();
                $adminCount = DB::table(config('permission.table_names.model_has_roles', 'model_has_roles'))
                    ->where(config('permission.column_names.role_pivot_key') ?: 'role_id', $adminRole->id)
                    ->where('model_type', User::class)
                    ->count();

                if ($adminCount <= 1) {
                    throw ValidationException::withMessages([
                        'roles' => 'Role admin tidak dapat dilepas karena akun ini adalah satu-satunya admin.',
                    ]);
                }
            }

            $lockedUser->syncRoles($newRoles);

            if ($oldRoles !== $newRoles) {
                activity('user_roles')
                    ->causedBy($request->user())
                    ->performedOn($lockedUser)
                    ->withProperties(['old_roles' => $oldRoles, 'new_roles' => $newRoles])
                    ->log('Role akun diperbarui');
            }
        });

        return to_route('master.users.index')->with('success', "Role akun {$user->name} berhasil diperbarui.");
    }
}
