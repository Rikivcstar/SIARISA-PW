<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PpdbWave extends Model
{
    protected $fillable = [
        'name',
        'quota_dkv',
        'quota_mplb',
        'quota_lps',
        'open_at',
        'close_at',
        'is_active',
    ];

    protected $casts = [
        'open_at'   => 'datetime',
        'close_at'  => 'datetime',
        'is_active' => 'boolean',
    ];

    public function applicants(): HasMany
    {
        return $this->hasMany(PpdbApplicant::class);
    }

    public function isOpen(): bool
    {
        $now = now();

        return $this->is_active
            && $now->greaterThanOrEqualTo($this->open_at)
            && $now->lessThanOrEqualTo($this->close_at);
    }

    public function acceptedCountForMajor(string $majorCode): int
    {
        return $this->applicants()
            ->whereHas('majorChoice1', fn ($q) => $q->where('code', strtoupper($majorCode)))
            ->whereIn('status', ['accepted', 're_registered'])
            ->count();
    }

    public function quotaForMajor(string $majorCode): int
    {
        return match (strtoupper($majorCode)) {
            'DKV'  => $this->quota_dkv,
            'MPLB' => $this->quota_mplb,
            'LPS'  => $this->quota_lps,
            default => 0,
        };
    }
}
