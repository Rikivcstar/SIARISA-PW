<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Major;
use App\Models\User;

class MajorPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole(['admin', 'headmaster', 'teacher']);
    }

    public function create(User $user): bool
    {
        return $user->hasRole(['admin', 'headmaster']);
    }

    public function update(User $user, Major $major): bool
    {
        return $user->hasRole(['admin', 'headmaster']);
    }

    public function delete(User $user, Major $major): bool
    {
        return $user->hasRole('admin');
    }
}
