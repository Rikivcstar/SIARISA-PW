<?php

declare(strict_types=1);

namespace App\Actions\Fortify;

use App\Models\User;
use Illuminate\Auth\SessionGuard;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Fortify;

final class AuthenticateUser
{
    /**
     * @throws ValidationException
     */
    public function execute(Request $request): ?User
    {
        /** @var SessionGuard $guard */
        $guard = Auth::guard(config('fortify.guard', 'web'));
        $provider = $guard->getProvider();

        $credentials = [
            Fortify::username() => $request->input(Fortify::username()),
            'password' => $request->input('password'),
        ];

        $user = $provider->retrieveByCredentials($credentials);

        if (! $user instanceof User || ! $provider->validateCredentials($user, $credentials)) {
            return null;
        }

        if ($request->input('portal') === 'ppdb' && ! $user->hasRole('applicant')) {
            throw ValidationException::withMessages([
                Fortify::username() => ['Akun ini bukan akun calon siswa PPDB. Silakan gunakan halaman login PKL.'],
            ]);
        }

        if ($request->input('portal') !== 'ppdb' && $user->hasRole('applicant')) {
            throw ValidationException::withMessages([
                Fortify::username() => ['Akun calon siswa PPDB silakan login melalui Portal PPDB.'],
            ]);
        }

        if (config('hashing.rehash_on_login', true)) {
            $provider->rehashPasswordIfRequired($user, $credentials);
        }

        return $user;
    }
}
