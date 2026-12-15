<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Enums\PklPeriodStatus;
use App\Models\PklPeriod;
use App\Models\PklPeriodStage;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CreatePklPeriodStageAction
{
    /** @param array{name: string, starts_on: string, ends_on: string} $data */
    public function execute(PklPeriod $period, array $data, ValidatePklPeriodStageSchedule $validator): PklPeriodStage
    {
        return DB::transaction(function () use ($period, $data, $validator): PklPeriodStage {
            $lockedPeriod = PklPeriod::query()->lockForUpdate()->findOrFail($period->id);
            if ($lockedPeriod->status === PklPeriodStatus::Closed) {
                throw ValidationException::withMessages(['name' => 'Gelombang tidak dapat ditambahkan ke periode yang ditutup.']);
            }

            $validator->execute($lockedPeriod, $data);

            return $lockedPeriod->stages()->create($data);
        });
    }
}
