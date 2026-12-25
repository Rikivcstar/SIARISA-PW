<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\PpdbWave;
use App\Models\User;

class PpdbWavePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['admin', 'headmaster']);
    }

    public function create(User $user): bool
    {
        return $user->hasRole('admin');
    }

    public function update(User $user, PpdbWave $wave): bool
    {
        return $user->hasRole('admin');
    }

    public function delete(User $user, PpdbWave $wave): bool
    {
        return $user->hasRole('admin');
    }
}
