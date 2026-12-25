<?php

declare(strict_types=1);

namespace App\Policies;

use App\Enums\PpdbApplicantStatus;
use App\Models\PpdbApplicant;
use App\Models\User;

class PpdbApplicantPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['admin', 'headmaster']);
    }

    public function view(User $user, PpdbApplicant $applicant): bool
    {
        if ($user->hasAnyRole(['admin', 'headmaster'])) {
            return true;
        }

        return $user->hasRole('applicant') && $applicant->user_id === $user->id;
    }

    public function create(User $user): bool
    {
        return $user->hasRole('applicant');
    }

    public function update(User $user, PpdbApplicant $applicant): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        // Applicant can edit only if status is registered or revision_needed
        return $user->hasRole('applicant')
            && $applicant->user_id === $user->id
            && in_array($applicant->status, [
                PpdbApplicantStatus::Registered,
                PpdbApplicantStatus::RevisionNeeded,
            ], true);
    }

    public function verify(User $user): bool
    {
        return $user->hasRole('admin');
    }

    public function setResult(User $user): bool
    {
        return $user->hasRole('admin');
    }

    public function registerStudent(User $user, PpdbApplicant $applicant): bool
    {
        return $user->hasRole('applicant')
            && $applicant->user_id === $user->id
            && $applicant->isEligibleToRegister();
    }
}
