<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Enums\PklApplicationStatus;
use App\Models\IndustrySupervisor;
use App\Models\PklApplication;
use App\Models\PklSupervisor;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AssignPklSupervisorsAction
{
    /**
     * @param  array<string, mixed>  $data
     */
    public function execute(PklApplication $application, array $data): PklSupervisor
    {
        return DB::transaction(function () use ($application, $data): PklSupervisor {
            if ($application->status !== PklApplicationStatus::Approved) {
                throw ValidationException::withMessages(['application' => 'Pembimbing hanya dapat ditetapkan setelah seluruh persetujuan selesai.']);
            }

            $industrySupervisor = IndustrySupervisor::query()->find($data['industry_supervisor_id'] ?? null);
            if (! $industrySupervisor || $industrySupervisor->industry_id !== $application->industry_id) {
                throw ValidationException::withMessages(['industry_supervisor_id' => 'Pilih pembimbing yang berasal dari mitra penempatan siswa.']);
            }

            return PklSupervisor::updateOrCreate(
                ['pkl_application_id' => $application->id],
                [
                    'teacher_id' => $data['teacher_id'] ?? null,
                    'industry_supervisor_id' => $data['industry_supervisor_id'] ?? null,
                ]
            );
        });
    }
}
