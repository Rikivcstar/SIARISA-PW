<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Enums\PklApplicationStatus;
use App\Enums\PklPlacementStage;
use App\Models\PklApplication;
use Illuminate\Support\Facades\DB;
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

            return $application;
        });
    }
}
