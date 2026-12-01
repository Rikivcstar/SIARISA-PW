<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\PklApplication;
use App\Models\PklGrade;
use App\Models\User;

class PklGradePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole(['admin', 'headmaster', 'teacher', 'student', 'industry_supervisor']);
    }

    public function view(User $user, PklGrade $grade): bool
    {
        if ($user->hasRole(['admin', 'headmaster'])) {
            return true;
        }

        if ($user->hasRole('student')) {
            return $grade->pklApplication?->student?->user_id === $user->id;
        }

        if ($user->hasRole('teacher')) {
            return $grade->pklApplication?->supervisor?->teacher?->user_id === $user->id;
        }

        if ($user->hasRole('industry_supervisor')) {
            return $grade->pklApplication?->supervisor?->industrySupervisor?->user_id === $user->id;
        }

        return false;
    }

    public function gradeByTeacher(User $user, PklApplication $application): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if ($user->hasRole('teacher')) {
            return $application->supervisor?->teacher?->user_id === $user->id;
        }

        return false;
    }

    public function gradeByIndustry(User $user, PklApplication $application): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if ($user->hasRole('industry_supervisor')) {
            return $application->supervisor?->industry_supervisor?->user_id === $user->id;
        }

        return false;
    }

    public function downloadCertificate(User $user, PklGrade $grade): bool
    {
        if (! $grade->isCompleted()) {
            return false;
        }

        if ($user->hasRole(['admin', 'headmaster'])) {
            return true;
        }

        if ($user->hasRole('student')) {
            return $grade->pklApplication?->student?->user_id === $user->id;
        }

        if ($user->hasRole('teacher')) {
            return $grade->pklApplication?->supervisor?->teacher?->user_id === $user->id;
        }

        return false;
    }

    public function update(User $user, PklGrade $grade): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if ($user->hasRole('teacher')) {
            return $grade->pklApplication?->supervisor?->teacher?->user_id === $user->id;
        }

        if ($user->hasRole('industry_supervisor')) {
            return $grade->pklApplication?->supervisor?->industrySupervisor?->user_id === $user->id;
        }

        return false;
    }

    public function delete(User $user, PklGrade $grade): bool
    {
        return $user->hasRole('admin');
    }
}
