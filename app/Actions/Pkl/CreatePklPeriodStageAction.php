<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Enums\PklPeriodStatus;
use App\Models\PklPeriod;
use App\Models\PklPeriodStage;
use Illuminate\Validation\ValidationException;

class CreatePklPeriodStageAction
{
    /** @param array{name: string, starts_on: string, ends_on: string} $data */
    public function execute(PklPeriod $period, array $data, ValidatePklPeriodStageSchedule $validator): PklPeriodStage
    {
        if ($period->status === PklPeriodStatus::Closed) {
            throw ValidationException::withMessages(['name' => 'Gelombang tidak dapat ditambahkan ke periode yang ditutup.']);
        }

        $validator->execute($period, $data);

        return $period->stages()->create($data);
    }
}
