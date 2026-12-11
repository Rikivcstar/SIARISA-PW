<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\PklPeriod;
use App\Models\User;

class PklPeriodPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole(['admin', 'headmaster', 'teacher']);
    }

    public function create(User $user): bool
    {
        return $user->hasRole('admin');
    }

    public function update(User $user, PklPeriod $period): bool
    {
        return $user->hasRole('admin');
    }

    public function delete(User $user, PklPeriod $period): bool
    {
        return $user->hasRole('admin');
    }
}
