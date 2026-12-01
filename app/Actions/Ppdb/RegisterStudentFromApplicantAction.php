<?php

declare(strict_types=1);

namespace App\Actions\Ppdb;

use App\Enums\PpdbApplicantStatus;
use App\Models\Major;
use App\Models\PpdbApplicant;
use App\Models\Student;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class RegisterStudentFromApplicantAction
{
    /**
     * IN-01 / IN-02: Convert accepted applicant → Student record.
     *
     * - Reuses the applicant's User account (just changes role).
     * - Creates a Student record linked back via ppdb_applicant_id.
     * - Sets applicant status to ReRegistered.
     */
    public function execute(PpdbApplicant $applicant): Student
    {
        return DB::transaction(function () use ($applicant): Student {
            $user = $applicant->user;

            // Swap roles: remove applicant, assign student
            $user->removeRole('applicant');
            $user->assignRole('student');

            // Determine the jurusan from first choice
            $major = $applicant->majorChoice1;

            // Generate a simple NIS (school may edit later)
            $nis = 'PPDB-' . now()->format('Y') . '-' . str_pad((string) $applicant->id, 4, '0', STR_PAD_LEFT);

            $student = Student::create([
                'user_id'            => $user->id,
                'nis'                => $nis,
                'nisn'               => $applicant->nisn,
                'major_id'           => $major?->id ?? Major::first()->id,
                'ppdb_applicant_id'  => $applicant->id,
                'phone'              => $applicant->phone,
                'address'            => $applicant->address,
                'status'             => 'active',
            ]);

            $applicant->update([
                'status'        => PpdbApplicantStatus::ReRegistered,
                'registered_at' => now(),
            ]);

            return $student;
        });
    }
}
