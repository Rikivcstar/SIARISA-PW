<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Models\PklPeriod;
use App\Models\PklPeriodStage;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class DeletePklPeriodStageAction
{
    public function execute(PklPeriod $period, PklPeriodStage $stage): void
    {
        DB::transaction(function () use ($period, $stage): void {
            abort_unless($stage->pkl_period_id === $period->id, 404);
            PklPeriod::query()->lockForUpdate()->findOrFail($period->id);
            $lockedStage = PklPeriodStage::query()->whereKey($stage->id)->lockForUpdate()->firstOrFail();

            if ($lockedStage->applications()->exists()) {
                throw ValidationException::withMessages([
                    'stage' => 'Gelombang tidak dapat dihapus karena sudah dipakai dalam pengajuan siswa.',
                ]);
            }

            $lockedStage->delete();
        });
    }
}
