<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $pkl_period_id
 * @property string $name
 * @property Carbon $starts_on
 * @property Carbon $ends_on
 */
class PklPeriodStage extends Model
{
    protected $fillable = ['pkl_period_id', 'name', 'starts_on', 'ends_on'];

    protected function casts(): array
    {
        return ['starts_on' => 'date', 'ends_on' => 'date'];
    }

    public function period(): BelongsTo
    {
        return $this->belongsTo(PklPeriod::class, 'pkl_period_id');
    }

    public function applications(): HasMany
    {
        return $this->hasMany(PklApplication::class, 'pkl_period_stage_id');
    }

    public function quotas(): HasMany
    {
        return $this->hasMany(PklStageQuota::class, 'pkl_period_stage_id');
    }

    public function activeApplications(): HasMany
    {
        return $this->applications()->whereIn('status', ['submitted', 'approved']);
    }
}
