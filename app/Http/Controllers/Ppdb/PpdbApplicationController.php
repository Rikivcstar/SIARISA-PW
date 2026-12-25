<?php

declare(strict_types=1);

namespace App\Http\Controllers\Ppdb;

use App\Actions\Ppdb\GeneratePpdbProofPdfAction;
use App\Actions\Ppdb\SubmitApplicationAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Ppdb\StoreApplicantBiodataRequest;
use App\Models\Major;
use App\Models\PpdbApplicant;
use App\Models\PpdbWave;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PpdbApplicationController extends Controller
{
    /**
     * Show the applicant portal (biodata form + document upload).
     */
    public function show(Request $request): Response
    {
        Gate::authorize('create', PpdbApplicant::class);

        $user = $request->user();
        $applicant = PpdbApplicant::with(['wave', 'documents', 'majorChoice1', 'majorChoice2', 'student'])
            ->where('user_id', $user->id)
            ->first();

        $activeWave = PpdbWave::where('is_active', true)->first();
        $majors = Major::orderBy('name')->get(['id', 'name', 'code']);

        return Inertia::render('ppdb/apply/index', [
            'applicant' => $applicant,
            'activeWave' => $activeWave,
            'majors' => $majors,
        ]);
    }

    /**
     * Store / update biodata (single endpoint, upsert by user).
     */
    public function store(StoreApplicantBiodataRequest $request): RedirectResponse
    {
        Gate::authorize('create', PpdbApplicant::class);

        $user = $request->user();
        $activeWave = PpdbWave::where('is_active', true)->firstOrFail();

        $applicant = PpdbApplicant::updateOrCreate(
            ['user_id' => $user->id],
            array_merge($request->validated(), ['ppdb_wave_id' => $activeWave->id])
        );

        // Update the user's display name too
        $user->update(['name' => $request->full_name]);

        return back()->with('success', 'Biodata berhasil disimpan.');
    }

    /**
     * Submit the completed application for review.
     */
    public function submit(Request $request, SubmitApplicationAction $action): RedirectResponse
    {
        $applicant = PpdbApplicant::where('user_id', $request->user()->id)->firstOrFail();
        Gate::authorize('update', $applicant);

        $action->execute($applicant);

        return back()->with('success', 'Formulir berhasil disubmit. Silakan tunggu verifikasi admin.');
    }

    /**
     * Download PPDB registration proof PDF for the authenticated applicant.
     */
    public function downloadProof(Request $request, GeneratePpdbProofPdfAction $action): HttpResponse
    {
        $applicant = PpdbApplicant::where('user_id', $request->user()->id)->firstOrFail();

        return $action->execute($applicant)->download("Bukti-PPDB-{$applicant->id}.pdf");
    }
}
