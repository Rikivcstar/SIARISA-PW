<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Enums\PklPeriodStatus;
use App\Models\Industry;
use App\Models\Major;
use App\Models\PklPeriod;
use App\Models\PklPeriodStage;
use App\Models\PklStageQuota;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SetPklStageQuotaAction
{
    public function execute(PklPeriodStage $stage, int $industryId, int $majorId, int $quota): PklStageQuota
    {
        return DB::transaction(function () use ($stage, $industryId, $majorId, $quota): PklStageQuota {
            $lockedStage = PklPeriodStage::query()->with('period')->whereKey($stage->id)->firstOrFail();
            PklPeriod::query()->lockForUpdate()->findOrFail($lockedStage->pkl_period_id);
            $lockedStage = PklPeriodStage::query()->whereKey($stage->id)->lockForUpdate()->firstOrFail();
            if ($lockedStage->period()->value('status') === PklPeriodStatus::Closed->value) {
                throw ValidationException::withMessages(['quota' => 'Kuota gelombang pada periode yang ditutup tidak dapat diubah.']);
            }

            $industry = Industry::query()->whereKey($industryId)->where('is_active', true)->first();
            abort_unless($industry, 404);
            abort_unless(Major::query()->whereKey($majorId)->exists(), 404);

            $record = PklStageQuota::query()
                ->where('pkl_period_stage_id', $stage->id)
                ->where('industry_id', $industryId)
                ->where('major_id', $majorId)
                ->lockForUpdate()
                ->first();

            $occupied = $stage->applications()
                ->where('industry_id', $industryId)
                ->whereHas('student', fn ($query) => $query->where('major_id', $majorId))
                ->whereIn('status', ['submitted', 'approved'])
                ->count();

            if ($quota < $occupied) {
                throw ValidationException::withMessages([
                    'quota' => "Kuota tidak bisa kurang dari {$occupied} pengajuan aktif pada mitra dan jurusan ini.",
                ]);
            }

            $record ??= new PklStageQuota([
                'pkl_period_stage_id' => $stage->id,
                'industry_id' => $industryId,
                'major_id' => $majorId,
            ]);
            $record->quota = $quota;
            $record->save();

            activity('pkl_stage_quota')
                ->causedBy(auth()->user())
                ->performedOn($record)
                ->withProperties(['stage_id' => $stage->id, 'industry_id' => $industryId, 'major_id' => $majorId, 'quota' => $quota])
                ->log('Kuota gelombang PKL diperbarui');

            return $record;
        });
    }
}
