<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Major;
use App\Models\PpdbWave;
use Illuminate\Database\Seeder;

class PpdbWaveSeeder extends Seeder
{
    public function run(): void
    {
        PpdbWave::create([
            'name'       => 'Gelombang 1 TA 2026/2027',
            'quota_dkv'  => 36,
            'quota_mplb' => 36,
            'quota_lps'  => 36,
            'open_at'    => now()->subMonth(),
            'close_at'   => now()->addMonths(2),
            'is_active'  => true,
        ]);

        PpdbWave::create([
            'name'       => 'Gelombang 2 TA 2026/2027',
            'quota_dkv'  => 36,
            'quota_mplb' => 36,
            'quota_lps'  => 36,
            'open_at'    => now()->addMonths(3),
            'close_at'   => now()->addMonths(5),
            'is_active'  => false,
        ]);
    }
}
