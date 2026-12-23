<?php

declare(strict_types=1);

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Models\Industry;
use App\Models\IndustrySupervisor;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class IndustrySupervisorController extends Controller
{
    public function store(Request $request, Industry $industry): RedirectResponse
    {
        abort_unless($request->user()?->hasRole('admin'), 403);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['nullable', 'string', 'min:8'],
            'position' => ['nullable', 'string', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
        ], [
            'name.required' => 'Nama pembimbing DUDI wajib diisi.',
            'email.required' => 'Email akun pembimbing wajib diisi.',
            'email.email' => 'Format email tidak valid.',
            'email.unique' => 'Email sudah digunakan oleh akun lain.',
            'password.min' => 'Password minimal 8 karakter.',
        ]);

        DB::transaction(function () use ($industry, $validated): void {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make(! empty($validated['password']) ? $validated['password'] : 'password'),
            ]);
            $user->assignRole('industry_supervisor');

            IndustrySupervisor::create([
                'user_id' => $user->id,
                'industry_id' => $industry->id,
                'position' => $validated['position'] ?? null,
                'phone' => $validated['phone'] ?? null,
            ]);
        });

        return back()->with('success', "Akun pembimbing DUDI untuk {$industry->name} berhasil ditambahkan.");
    }

    public function update(Request $request, IndustrySupervisor $industrySupervisor): RedirectResponse
    {
        abort_unless($request->user()?->hasRole('admin'), 403);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($industrySupervisor->user_id)],
            'password' => ['nullable', 'string', 'min:8'],
            'position' => ['nullable', 'string', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
        ], [
            'name.required' => 'Nama pembimbing DUDI wajib diisi.',
            'email.required' => 'Email akun pembimbing wajib diisi.',
            'email.unique' => 'Email sudah digunakan oleh akun lain.',
            'password.min' => 'Password minimal 8 karakter.',
        ]);

        DB::transaction(function () use ($industrySupervisor, $validated): void {
            $userPayload = [
                'name' => $validated['name'],
                'email' => $validated['email'],
            ];

            if (! empty($validated['password'])) {
                $userPayload['password'] = Hash::make($validated['password']);
            }

            $industrySupervisor->user()->update($userPayload);
            $industrySupervisor->update([
                'position' => $validated['position'] ?? null,
                'phone' => $validated['phone'] ?? null,
            ]);
        });

        return back()->with('success', 'Data akun pembimbing DUDI berhasil diperbarui.');
    }

    public function destroy(Request $request, IndustrySupervisor $industrySupervisor): RedirectResponse
    {
        abort_unless($request->user()?->hasRole('admin'), 403);

        if ($industrySupervisor->supervisorAssignments()->exists()) {
            return back()->with('error', 'Pembimbing DUDI tidak dapat dihapus karena sedang membimbing siswa PKL.');
        }

        DB::transaction(function () use ($industrySupervisor): void {
            $user = $industrySupervisor->user;
            $industrySupervisor->delete();
            $user?->delete();
        });

        return back()->with('success', 'Akun pembimbing DUDI berhasil dihapus.');
    }
}
