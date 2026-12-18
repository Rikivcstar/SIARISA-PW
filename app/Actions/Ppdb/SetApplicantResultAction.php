<?php

declare(strict_types=1);

namespace App\Actions\Ppdb;

use App\Enums\PpdbApplicantStatus;
use App\Models\PpdbApplicant;
use App\Notifications\SiarisaDatabaseNotification;
use Illuminate\Validation\ValidationException;

class SetApplicantResultAction
{
    /**
     * Admin sets applicant result to Accepted, Rejected, or RevisionNeeded.
     */
    public function execute(PpdbApplicant $applicant, string $status, ?string $rejectionNotes = null): PpdbApplicant
    {
        $newStatus = PpdbApplicantStatus::from($status);

        if ($newStatus === PpdbApplicantStatus::Accepted
            && ! in_array($applicant->status, [PpdbApplicantStatus::Accepted, PpdbApplicantStatus::ReRegistered], true)
        ) {
            $applicant->loadMissing(['wave', 'majorChoice1']);
            $wave = $applicant->wave;
            $major = $applicant->majorChoice1;

            if ($wave && $major) {
                $quota = $wave->quotaForMajor($major->code);
                $acceptedCount = $wave->acceptedCountForMajor($major->code);

                if ($quota > 0 && $acceptedCount >= $quota) {
                    throw ValidationException::withMessages([
                        'status' => "Kuota jurusan {$major->code} pada {$wave->name} sudah penuh ({$acceptedCount}/{$quota}).",
                    ]);
                }
            }
        }

        $applicant->update([
            'status'          => $newStatus,
            'rejection_notes' => in_array($newStatus, [
                PpdbApplicantStatus::Rejected,
                PpdbApplicantStatus::RevisionNeeded,
            ], true) ? $rejectionNotes : null,
        ]);

        $applicant->loadMissing('user');
        $tone = match ($newStatus) {
            PpdbApplicantStatus::Accepted => 'success',
            PpdbApplicantStatus::Rejected => 'danger',
            default => 'warning',
        };
        $applicant->user?->notify(new SiarisaDatabaseNotification(
            title: 'Hasil Seleksi PPDB Ditetapkan',
            message: "Status seleksi PPDB Anda sekarang: {$newStatus->label()}.",
            url: '/ppdb/results',
            category: 'ppdb',
            tone: $tone,
        ));

        return $applicant->refresh();
    }
}
