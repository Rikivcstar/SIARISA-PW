<?php

declare(strict_types=1);

namespace App\Actions\Ppdb;

use App\Enums\PpdbApplicantStatus;
use App\Models\Classroom;
use App\Models\Major;
use App\Models\PpdbApplicant;
use App\Models\Student;
use App\Notifications\SiarisaDatabaseNotification;
use Illuminate\Support\Facades\DB;

class RegisterStudentFromApplicantAction
{
    /**
     * IN-01 / IN-02: Convert accepted applicant -> Student record.
     *
     * - Reuses the applicant's User account (just changes role).
     * - Creates a Student record linked back via ppdb_applicant_id.
     * - Sets applicant status to ReRegistered.
     *
     * @param  array{classroom_id?: int|null, nis?: string|null}  $options
     */
    public function execute(PpdbApplicant $applicant, array $options = []): Student
    {
        return DB::transaction(function () use ($applicant, $options): Student {
            if ($applicant->student()->exists()) {
                return $applicant->student;
            }

            $user = $applicant->user;

            // Swap roles: remove applicant, assign student
            $user->removeRole('applicant');
            $user->assignRole('student');

            // Determine the jurusan from first choice
            $major = $applicant->majorChoice1;
            $majorId = $major?->id ?? Major::first()->id;

            $classroomId = $options['classroom_id'] ?? null;
            if (! $classroomId) {
                $classroomId = Classroom::query()
                    ->where('major_id', $majorId)
                    ->whereHas('academicYear', fn ($q) => $q->where('is_active', true))
                    ->value('id');
            }

            $customNis = isset($options['nis']) ? trim((string) $options['nis']) : '';
            $nis = $customNis !== ''
                ? $customNis
                : 'PPDB-'.now()->format('Y').'-'.str_pad((string) $applicant->id, 4, '0', STR_PAD_LEFT);

            $student = Student::create([
                'user_id'            => $user->id,
                'nis'                => $nis,
                'nisn'               => $applicant->nisn,
                'major_id'           => $majorId,
                'classroom_id'       => $classroomId,
                'ppdb_applicant_id'  => $applicant->id,
                'phone'              => $applicant->phone,
                'address'            => $applicant->address,
                'status'             => 'active',
            ]);

            $applicant->update([
                'status'        => PpdbApplicantStatus::ReRegistered,
                'registered_at' => now(),
            ]);

            $user->notify(new SiarisaDatabaseNotification(
                title: 'Akun Siswa Aktif',
                message: "Selamat! Daftar ulang PPDB Anda telah diproses. Anda resmi terdaftar sebagai siswa aktif (NIS: {$student->nis}).",
                url: '/dashboard',
                category: 'ppdb',
                tone: 'success',
            ));

            return $student;
        });
    }
}
