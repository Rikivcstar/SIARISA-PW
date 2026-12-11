<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Enums\PklPeriodStatus;
use App\Models\PklPeriod;

class CreatePklPeriodAction
{
    /** @param array{academic_year_id: int, name: string} $data */
    public function execute(array $data): PklPeriod
    {
        return PklPeriod::create([...$data, 'status' => PklPeriodStatus::Draft]);
    }
}
