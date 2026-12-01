<?php

declare(strict_types=1);

namespace App\Actions\Ppdb;

use App\Enums\PpdbApplicantStatus;
use App\Models\PpdbApplicant;
use Illuminate\Validation\ValidationException;

class SubmitApplicationAction
{
    /**
     * Validate completeness and move status from Registered → Verified (under review).
     */
    public function execute(PpdbApplicant $applicant): PpdbApplicant
    {
        if (! $applicant->hasRequiredDocuments()) {
            throw ValidationException::withMessages([
                'documents' => 'Semua dokumen wajib (KK, Akta, Ijazah/SKL, Foto) harus diunggah sebelum submit.',
            ]);
        }

        if (! $applicant->full_name || ! $applicant->birth_date || ! $applicant->major_choice_1_id) {
            throw ValidationException::withMessages([
                'biodata' => 'Lengkapi biodata terlebih dahulu sebelum submit.',
            ]);
        }

        $applicant->update([
            'status'       => PpdbApplicantStatus::Verified,
            'submitted_at' => now(),
        ]);

        return $applicant->refresh();
    }
}
