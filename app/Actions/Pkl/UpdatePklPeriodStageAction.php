<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Enums\PklPeriodStatus;
use App\Models\PklPeriod;
use App\Models\PklPeriodStage;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class UpdatePklPeriodStageAction
{
    /** @param array{name: string, starts_on: string, ends_on: string} $data */
    public function execute(
        PklPeriod $period,
        PklPeriodStage $stage,
        array $data,
        ValidatePklPeriodStageSchedule $validator
    ): PklPeriodStage {
        return DB::transaction(function () use ($period, $stage, $data, $validator): PklPeriodStage {
            abort_unless($stage->pkl_period_id === $period->id, 404);
            $lockedPeriod = PklPeriod::query()->lockForUpdate()->findOrFail($period->id);
            $stage = PklPeriodStage::query()->whereKey($stage->id)->lockForUpdate()->firstOrFail();

            if ($lockedPeriod->status === PklPeriodStatus::Closed) {
                throw ValidationException::withMessages(['name' => 'Gelombang pada periode yang ditutup tidak dapat diubah.']);
            }

            if ($stage->applications()->exists()) {
                throw ValidationException::withMessages([
                    'name' => 'Gelombang tidak dapat diubah setelah dipakai dalam pengajuan siswa.',
                ]);
            }

            $validator->execute($lockedPeriod, $data, $stage->id);
            $stage->update($data);

            return $stage->refresh();
        });
    }
}
