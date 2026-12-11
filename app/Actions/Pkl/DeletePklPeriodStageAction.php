<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Models\PklPeriod;
use App\Models\PklPeriodStage;

class DeletePklPeriodStageAction
{
    public function execute(PklPeriod $period, PklPeriodStage $stage): void
    {
        abort_unless($stage->pkl_period_id === $period->id, 404);
        $stage->delete();
    }
}
