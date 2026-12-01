<?php

declare(strict_types=1);

namespace App\Http\Controllers\Ppdb;

use App\Http\Controllers\Controller;
use App\Models\PpdbApplicant;
use App\Models\PpdbWave;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PpdbPublicController extends Controller
{
    public function results(Request $request): Response
    {
        $user = $request->user();
        $search = $request->string('search')->trim()->toString();
        $activeWave = PpdbWave::where('is_active', true)->first();

        $myApplication = null;
        if ($user->hasRole('applicant')) {
            $myApplication = PpdbApplicant::with(['wave', 'majorChoice1', 'majorChoice2'])
                ->where('user_id', $user->id)
                ->first();
        }

        $announcements = PpdbApplicant::with(['wave', 'majorChoice1'])
            ->whereIn('status', ['accepted', 're_registered'])
            ->when($activeWave, fn ($q) => $q->where('ppdb_wave_id', $activeWave->id))
            ->when($search !== '', function ($q) use ($search): void {
                $q->where(function ($sub) use ($search): void {
                    $sub->where('full_name', 'like', "%{$search}%")
                        ->orWhere('nisn', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('ppdb/results/index', [
            'activeWave'    => $activeWave,
            'myApplication' => $myApplication,
            'announcements' => $announcements,
            'filters'       => ['search' => $search],
        ]);
    }
}
