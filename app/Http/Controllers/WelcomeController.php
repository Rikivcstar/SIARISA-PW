<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Industry;
use App\Models\Major;
use App\Models\PpdbWave;
use App\Models\Setting;
use Inertia\Inertia;
use Inertia\Response;

class WelcomeController extends Controller
{
    public function __invoke(): Response
    {
        $wave = PpdbWave::query()
            ->where('is_active', true)
            ->first(['id', 'name', 'open_at', 'close_at', 'is_active']);

        $pklPartners = Industry::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'city', 'address'])
            ->map(fn (Industry $industry): array => [
                'id' => $industry->id,
                'name' => $industry->name,
                'city' => $industry->city,
                'address' => $industry->address,
            ])
            ->all();

        return Inertia::render('welcome', [
            'ppdbWave' => $wave ? [
                'id' => $wave->id,
                'name' => $wave->name,
                'open_at' => $wave->open_at?->translatedFormat('d F Y') ?? '',
                'close_at' => $wave->close_at?->translatedFormat('d F Y') ?? '',
                'status' => $wave->isOpen()
                    ? 'open'
                    : (now()->lt($wave->open_at) ? 'upcoming' : 'closed'),
            ] : null,
            'pklPartners' => $pklPartners,
            'majors' => Major::query()
                ->orderBy('name')
                ->get(['id', 'name', 'code']),
            'publicContact' => [
                'address' => Setting::getValue(
                    'school_address',
                    'Jl. Transyogi KM. 5 Cariu, Kab. Bogor, Jawa Barat',
                ),
                'phone' => Setting::getValue('school_phone'),
                'email' => Setting::getValue('school_email'),
            ],
        ]);
    }
}
