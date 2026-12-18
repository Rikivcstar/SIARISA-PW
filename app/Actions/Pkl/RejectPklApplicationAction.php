<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Enums\PklApplicationStatus;
use App\Enums\PklPlacementStage;
use App\Models\PklApplication;
use App\Notifications\SiarisaDatabaseNotification;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RejectPklApplicationAction
{
    public function execute(PklApplication $application, string $reason): PklApplication
    {
        return DB::transaction(function () use ($application, $reason): PklApplication {
            if ($application->status !== PklApplicationStatus::Submitted || $application->placement_stage !== null) {
                throw ValidationException::withMessages(['status' => 'Pengajuan sudah masuk tahap persetujuan pimpinan dan tidak dapat diverifikasi ulang.']);
            }

            $application->update([
                'status' => PklApplicationStatus::Rejected,
                'placement_stage' => PklPlacementStage::Rejected,
                'rejection_reason' => $reason,
            ]);

            $application->loadMissing('student.user', 'industry');
            $application->student?->user?->notify(new SiarisaDatabaseNotification(
                title: 'Pengajuan PKL Ditolak',
                message: "Pengajuan PKL di {$application->industry?->name} ditolak: {$reason}",
                url: '/pkl/applications',
                category: 'pkl',
                tone: 'danger',
            ));

            return $application;
        });
    }
}
