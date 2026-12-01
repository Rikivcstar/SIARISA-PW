<?php

declare(strict_types=1);

namespace App\Http\Controllers\Ppdb;

use App\Http\Controllers\Controller;
use App\Http\Requests\Ppdb\StorePpdbWaveRequest;
use App\Models\PpdbApplicant;
use App\Models\PpdbWave;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PpdbWaveController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', \App\Models\PpdbApplicant::class);

        $waves = PpdbWave::withCount('applicants')
            ->latest()
            ->get();

        return Inertia::render('ppdb/waves/index', [
            'waves' => $waves,
        ]);
    }

    public function store(StorePpdbWaveRequest $request): RedirectResponse
    {
        Gate::authorize('viewAny', \App\Models\PpdbApplicant::class);

        PpdbWave::create($request->validated());

        return back()->with('success', 'Gelombang PPDB berhasil ditambahkan.');
    }

    public function update(StorePpdbWaveRequest $request, PpdbWave $wave): RedirectResponse
    {
        Gate::authorize('viewAny', \App\Models\PpdbApplicant::class);

        $wave->update($request->validated());

        return back()->with('success', 'Gelombang PPDB berhasil diperbarui.');
    }

    public function destroy(PpdbWave $wave): RedirectResponse
    {
        Gate::authorize('viewAny', \App\Models\PpdbApplicant::class);

        $wave->delete();

        return back()->with('success', 'Gelombang PPDB berhasil dihapus.');
    }

    public function toggleActive(PpdbWave $wave): RedirectResponse
    {
        Gate::authorize('viewAny', \App\Models\PpdbApplicant::class);

        // Deactivate all, then toggle this one
        if (! $wave->is_active) {
            PpdbWave::where('is_active', true)->update(['is_active' => false]);
        }

        $wave->update(['is_active' => ! $wave->is_active]);

        return back()->with('success', $wave->is_active ? 'Gelombang diaktifkan.' : 'Gelombang dinonaktifkan.');
    }
}
