<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Enums\PklApplicationStatus;
use App\Enums\PklPeriodStatus;
use App\Models\AcademicYear;
use App\Models\Industry;
use App\Models\PklApplication;
use App\Models\PklPeriod;
use App\Models\PklPeriodStage;
use App\Models\PklStageQuota;
use App\Models\Student;
use App\Models\User;
use App\Notifications\SiarisaDatabaseNotification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\ValidationException;

class SubmitPklApplicationAction
{
    /**
     * @param  array<string, mixed>  $data
     */
    public function execute(int $studentId, array $data, string $source = 'student', ?int $proposedBy = null): PklApplication
    {
        return DB::transaction(function () use ($studentId, $data, $source, $proposedBy): PklApplication {
            $academicYearId = $data['academic_year_id'] ?? null;

            if (! $academicYearId) {
                $activeYear = AcademicYear::where('is_active', true)->first();
                $academicYearId = $activeYear?->id;
            }

            if (! $academicYearId) {
                throw ValidationException::withMessages([
                    'academic_year_id' => 'Tidak ada tahun ajaran aktif saat ini.',
                ]);
            }

            $stage = $this->resolveStage($academicYearId, $data['pkl_period_stage_id'] ?? null);
            $student = Student::query()->findOrFail($studentId);
            $industry = Industry::query()->whereKey($data['industry_id'])->where('is_active', true)->first();

            if (! $industry) {
                throw ValidationException::withMessages(['industry_id' => 'Mitra yang dipilih tidak aktif.']);
            }

            $quota = PklStageQuota::query()
                ->where('pkl_period_stage_id', $stage->id)
                ->where('industry_id', $industry->id)
                ->where('major_id', $student->major_id)
                ->lockForUpdate()
                ->first();

            if (! $quota) {
                throw ValidationException::withMessages(['industry_id' => 'Kuota mitra untuk jurusan Anda pada gelombang ini belum tersedia.']);
            }

            $occupied = PklApplication::query()
                ->where('pkl_period_stage_id', $stage->id)
                ->where('industry_id', $industry->id)
                ->whereIn('status', ['submitted', 'approved'])
                ->whereHas('student', fn ($query) => $query->where('major_id', $student->major_id))
                ->count();

            if ($occupied >= $quota->quota) {
                throw ValidationException::withMessages(['industry_id' => 'Kuota mitra untuk jurusan Anda pada gelombang ini sudah penuh.']);
            }

            $schedule = [
                'pkl_period_stage_id' => $stage->id,
                'start_date' => $stage->starts_on->toDateString(),
                'end_date' => $stage->ends_on->toDateString(),
                'placement_stage' => $source === 'school' ? 'pending_headmaster' : null,
                'source' => $source,
                'school_proposed_by' => $source === 'school' ? $proposedBy : null,
            ];

            $existing = PklApplication::where('student_id', $studentId)
                ->where('academic_year_id', $academicYearId)
                ->lockForUpdate()
                ->first();

            if ($existing) {
                if ($existing->status === PklApplicationStatus::Approved) {
                    throw ValidationException::withMessages([
                        'industry_id' => 'Pengajuan PKL Anda pada tahun ajaran ini sudah disetujui.',
                    ]);
                }

                if ($existing->status === PklApplicationStatus::Submitted) {
                    throw ValidationException::withMessages([
                        'industry_id' => 'Anda masih memiliki berkas pengajuan PKL yang sedang menunggu verifikasi.',
                    ]);
                }

                // If previously rejected, update it to re-submit
                $existing->placementApprovals()->delete();
                $existing->update([
                    'industry_id' => $data['industry_id'],
                    'status' => PklApplicationStatus::Submitted,
                    ...$schedule,
                    'rejection_reason' => null,
                ]);

                $this->notifySubmission($existing, $student, $industry, $source);

                return $existing;
            }

            $application = PklApplication::create([
                'student_id' => $studentId,
                'industry_id' => $data['industry_id'],
                'academic_year_id' => $academicYearId,
                'status' => PklApplicationStatus::Submitted,
                ...$schedule,
            ]);

            $this->notifySubmission($application, $student, $industry, $source);

            return $application;
        });
    }

    private function notifySubmission(PklApplication $application, Student $student, Industry $industry, string $source): void
    {
        $student->loadMissing('user');
        $studentName = $student->user?->name ?? 'Siswa';

        if ($source === 'school') {
            $headmasters = User::role('headmaster')->get();
            if ($headmasters->isNotEmpty()) {
                Notification::send($headmasters, new SiarisaDatabaseNotification(
                    title: 'Usulan Penempatan PKL',
                    message: "Penempatan PKL {$studentName} di {$industry->name} menunggu persetujuan Kepala Sekolah.",
                    url: '/pkl/applications',
                    category: 'pkl',
                    tone: 'warning',
                ));
            }

            return;
        }

        $admins = User::role('admin')->get();
        if ($admins->isNotEmpty()) {
            Notification::send($admins, new SiarisaDatabaseNotification(
                title: 'Pengajuan PKL Baru',
                message: "{$studentName} mengajukan tempat PKL di {$industry->name}.",
                url: '/pkl/applications',
                category: 'pkl',
                tone: 'info',
            ));
        }
    }

    private function resolveStage(int|string $academicYearId, int|string|null $stageId): PklPeriodStage
    {
        $period = PklPeriod::query()
            ->where('academic_year_id', $academicYearId)
            ->lockForUpdate()
            ->first();

        if (! $period) {
            throw ValidationException::withMessages([
                'pkl_period_stage_id' => 'Sekolah belum mengatur periode PKL untuk tahun ajaran aktif.',
            ]);
        }

        if ($period->status !== PklPeriodStatus::Open) {
            throw ValidationException::withMessages([
                'pkl_period_stage_id' => 'Periode PKL tahun ajaran ini belum dibuka untuk pengajuan.',
            ]);
        }

        if (! $stageId) {
            throw ValidationException::withMessages([
                'pkl_period_stage_id' => 'Pilih gelombang PKL yang telah dijadwalkan sekolah.',
            ]);
        }

        $stage = PklPeriodStage::query()
            ->where('pkl_period_id', $period->id)
            ->lockForUpdate()
            ->find($stageId);

        if (! $stage) {
            throw ValidationException::withMessages([
                'pkl_period_stage_id' => 'Gelombang tidak termasuk dalam periode PKL yang sedang dibuka.',
            ]);
        }

        if ($stage->ends_on->lt(today())) {
            throw ValidationException::withMessages([
                'pkl_period_stage_id' => 'Gelombang PKL yang sudah berakhir tidak dapat dipilih.',
            ]);
        }

        return $stage;
    }
}
