<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\PklPeriodStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PklPeriod extends Model
{
    protected $fillable = ['academic_year_id', 'name', 'status'];

    protected function casts(): array
    {
        return ['status' => PklPeriodStatus::class];
    }

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function stages(): HasMany
    {
        return $this->hasMany(PklPeriodStage::class)->orderBy('starts_on');
    }
}
