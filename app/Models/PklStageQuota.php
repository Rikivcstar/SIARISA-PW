<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PklStageQuota extends Model
{
    protected $fillable = ['pkl_period_stage_id', 'industry_id', 'major_id', 'quota'];

    protected function casts(): array
    {
        return ['quota' => 'integer'];
    }

    public function stage(): BelongsTo
    {
        return $this->belongsTo(PklPeriodStage::class, 'pkl_period_stage_id');
    }

    public function industry(): BelongsTo
    {
        return $this->belongsTo(Industry::class);
    }

    public function major(): BelongsTo
    {
        return $this->belongsTo(Major::class);
    }
}
