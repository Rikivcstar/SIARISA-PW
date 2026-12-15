<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Enums\PklPeriodStatus;
use App\Models\PklPeriod;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class UpdatePklPeriodAction
{
    /** @param array{name: string, status: string} $data */
    public function execute(PklPeriod $period, array $data): PklPeriod
    {
        return DB::transaction(function () use ($period, $data): PklPeriod {
            $lockedPeriod = PklPeriod::query()->lockForUpdate()->findOrFail($period->id);

            if ($data['status'] === PklPeriodStatus::Open->value && ! $lockedPeriod->stages()->exists()) {
                throw ValidationException::withMessages([
                    'status' => 'Tambahkan minimal satu gelombang sebelum membuka periode PKL.',
                ]);
            }

            $lockedPeriod->update($data);

            return $lockedPeriod->refresh();
        });
    }
}
