<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Models\PklPeriod;
use App\Models\PklPeriodStage;
use Illuminate\Validation\ValidationException;

class DeletePklPeriodStageAction
{
    public function execute(PklPeriod $period, PklPeriodStage $stage): void
    {
        abort_unless($stage->pkl_period_id === $period->id, 404);

        if ($stage->applications()->exists()) {
            throw ValidationException::withMessages([
                'stage' => 'Gelombang tidak dapat dihapus karena sudah dipakai dalam pengajuan siswa.',
            ]);
        }

        $stage->delete();
    }
}
