<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Models\PklPeriod;
use App\Enums\PklPeriodStatus;
use Illuminate\Validation\ValidationException;

class UpdatePklPeriodAction
{
    /** @param array{name: string, status: string} $data */
    public function execute(PklPeriod $period, array $data): PklPeriod
    {
        if ($data['status'] === PklPeriodStatus::Open->value && ! $period->stages()->exists()) {
            throw ValidationException::withMessages([
                'status' => 'Tambahkan minimal satu gelombang sebelum membuka periode PKL.',
            ]);
        }

        $period->update($data);

        return $period->refresh();
    }
}
