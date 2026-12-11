<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Models\PklPeriod;
use App\Models\PklPeriodStage;
use Illuminate\Support\Carbon;
use Illuminate\Validation\ValidationException;

class ValidatePklPeriodStageSchedule
{
    /** @param array{name: string, starts_on: string, ends_on: string} $data */
    public function execute(PklPeriod $period, array $data, ?int $ignoreStageId = null): void
    {
        $start = Carbon::parse($data['starts_on'])->startOfDay();
        $end = Carbon::parse($data['ends_on'])->startOfDay();
        $expectedEnd = $start->copy()->addMonthsNoOverflow(2)->subDay();
        $year = $period->academicYear;

        if (! $end->isSameDay($expectedEnd)) {
            throw ValidationException::withMessages(['ends_on' => 'Masa PKL setiap gelombang harus berlangsung tepat dua bulan.']);
        }

        if ($start->lt($year->start_date) || $end->gt($year->end_date)) {
            throw ValidationException::withMessages(['starts_on' => 'Jadwal gelombang harus berada dalam rentang tahun ajaran.']);
        }

        $overlaps = PklPeriodStage::query()
            ->where('pkl_period_id', $period->id)
            ->when($ignoreStageId, fn ($query) => $query->where('id', '!=', $ignoreStageId))
            ->whereDate('starts_on', '<=', $end->toDateString())
            ->whereDate('ends_on', '>=', $start->toDateString())
            ->exists();

        if ($overlaps) {
            throw ValidationException::withMessages(['starts_on' => 'Jadwal gelombang tidak boleh bertumpang tindih dengan gelombang lain.']);
        }
    }
}
