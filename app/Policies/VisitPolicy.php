<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\PklApplication;
use App\Models\Teacher;
use App\Models\User;
use App\Models\Visit;

class VisitPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole(['admin', 'headmaster', 'teacher']);
    }

    public function view(User $user, Visit $visit): bool
    {
        if ($user->hasRole(['admin', 'headmaster'])) {
            return true;
        }

        $visit->loadMissing('teacher');

        return $user->hasRole('teacher') && $visit->teacher?->user_id === $user->id;
    }

    public function create(User $user, ?PklApplication $application = null): bool
    {
        if (! $user->hasRole('teacher') || ! $application) {
            return false;
        }

        $teacherId = Teacher::where('user_id', $user->id)->value('id');
        $application->loadMissing('supervisor');

        return $teacherId !== null && $application->supervisor?->teacher_id === $teacherId;
    }

    public function update(User $user, Visit $visit): bool
    {
        $visit->loadMissing('teacher');

        return $user->hasRole('teacher') && $visit->teacher?->user_id === $user->id;
    }

    public function delete(User $user, Visit $visit): bool
    {
        return $this->update($user, $visit);
    }
}
