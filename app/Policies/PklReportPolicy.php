<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\PklReport;
use App\Models\User;

class PklReportPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole(['admin', 'headmaster', 'teacher', 'student']);
    }

    public function view(User $user, PklReport $report): bool
    {
        if ($user->hasRole(['admin', 'headmaster'])) {
            return true;
        }

        $report->loadMissing('pklApplication.student', 'pklApplication.supervisor.teacher');

        if ($user->hasRole('student')) {
            return $report->pklApplication->student->user_id === $user->id;
        }

        if ($user->hasRole('teacher')) {
            return $report->pklApplication->supervisor?->teacher?->user_id === $user->id;
        }

        return false;
    }

    public function create(User $user): bool
    {
        return $user->hasRole('student');
    }

    public function review(User $user, PklReport $report): bool
    {
        if ($user->hasRole(['admin', 'headmaster'])) {
            return true;
        }

        if (! $user->hasRole('teacher')) {
            return false;
        }

        $report->loadMissing('pklApplication.supervisor.teacher');

        return $report->pklApplication->supervisor?->teacher?->user_id === $user->id;
    }
}
