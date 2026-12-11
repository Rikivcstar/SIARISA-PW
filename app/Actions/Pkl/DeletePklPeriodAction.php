<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Models\PklPeriod;
use Illuminate\Validation\ValidationException;

class DeletePklPeriodAction
{
    public function execute(PklPeriod $period): void
    {
        if ($period->stages()->exists()) {
            throw ValidationException::withMessages(['period' => 'Hapus seluruh gelombang sebelum menghapus periode PKL.']);
        }

        $period->delete();
    }
}
