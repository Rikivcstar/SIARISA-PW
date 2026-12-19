<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Enums\PklApplicationStatus;
use App\Enums\PklPlacementStage;
use App\Models\PklApplication;
use App\Models\User;
use App\Notifications\SiarisaDatabaseNotification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\ValidationException;

class ApprovePklApplicationAction
{
    /**
     * @param  array<string, mixed>  $data
     */
    public function execute(PklApplication $application, array $data = []): PklApplication
    {
        return DB::transaction(function () use ($application): PklApplication {
            if ($application->status !== PklApplicationStatus::Submitted || $application->placement_stage !== null) {
                throw ValidationException::withMessages(['status' => 'Pengajuan tidak dapat diteruskan ke persetujuan penempatan.']);
            }

            $application->update([
                'placement_stage' => PklPlacementStage::PendingHeadmaster,
                'rejection_reason' => null,
            ]);

            $application->loadMissing('student.user', 'industry');
            $application->student?->user?->notify(new SiarisaDatabaseNotification(
                title: 'Pengajuan PKL Diteruskan',
                message: "Pengajuan PKL Anda di {$application->industry?->name} diteruskan untuk persetujuan penempatan.",
                url: '/pkl/applications',
                category: 'pkl',
                tone: 'info',
            ));

            $headmasters = User::role('headmaster')->get();
            if ($headmasters->isNotEmpty()) {
                Notification::send($headmasters, new SiarisaDatabaseNotification(
                    title: 'Persetujuan Penempatan PKL',
                    message: "Pengajuan PKL {$application->student?->user?->name} di {$application->industry?->name} menunggu persetujuan Kepala Sekolah.",
                    url: '/pkl/applications',
                    category: 'pkl',
                    tone: 'warning',
                ));
            }

            return $application;
        });
    }
}
