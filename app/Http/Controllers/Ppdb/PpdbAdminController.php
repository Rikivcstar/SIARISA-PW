<?php

declare(strict_types=1);

namespace App\Http\Controllers\Ppdb;

use App\Actions\Ppdb\GeneratePpdbProofPdfAction;
use App\Actions\Ppdb\SetApplicantResultAction;
use App\Actions\Ppdb\VerifyDocumentAction;
use App\Exports\PpdbApplicantsExport;
use App\Http\Controllers\Controller;
use Maatwebsite\Excel\Facades\Excel;
use App\Http\Requests\Ppdb\AdminSetResultRequest;
use App\Http\Requests\Ppdb\AdminVerifyDocumentRequest;
use App\Models\Classroom;
use App\Models\PpdbApplicant;
use App\Models\PpdbDocument;
use App\Models\PpdbWave;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PpdbAdminController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', PpdbApplicant::class);

        $waves = PpdbWave::orderByDesc('created_at')->get(['id', 'name']);

        $applicants = PpdbApplicant::with(['user', 'wave', 'majorChoice1', 'majorChoice2', 'documents', 'student'])
            ->when($request->wave_id, fn ($q) => $q->where('ppdb_wave_id', $request->wave_id))
            ->when($request->status, fn ($q) => $q->where('status', $request->status))
            ->when($request->search, function ($q) use ($request): void {
                $q->where(function ($q) use ($request): void {
                    $q->where('full_name', 'like', "%{$request->search}%")
                      ->orWhere('nisn', 'like', "%{$request->search}%");
                });
            })
            ->latest()
            ->paginate(20)
            ->withQueryString();

        // KPI
        $stats = [
            'total'          => PpdbApplicant::count(),
            'submitted'      => PpdbApplicant::whereIn('status', ['verified', 'accepted', 'rejected', 'revision_needed', 're_registered'])->count(),
            'accepted'       => PpdbApplicant::where('status', 'accepted')->count(),
            'rejected'       => PpdbApplicant::where('status', 'rejected')->count(),
            're_registered'  => PpdbApplicant::where('status', 're_registered')->count(),
        ];

        return Inertia::render('ppdb/admin/index', [
            'applicants' => $applicants,
            'waves'      => $waves,
            'stats'      => $stats,
            'filters'    => $request->only(['search', 'status', 'wave_id']),
        ]);
    }

    public function show(PpdbApplicant $applicant): Response
    {
        Gate::authorize('view', $applicant);

        $applicant->load(['user', 'wave', 'majorChoice1', 'majorChoice2', 'documents.verifier', 'student']);

        $classrooms = Classroom::query()
            ->whereHas('academicYear', fn ($q) => $q->where('is_active', true))
            ->when($applicant->major_choice_1_id, fn ($q) => $q->where('major_id', $applicant->major_choice_1_id))
            ->orderBy('name')
            ->get(['id', 'name', 'major_id']);

        return Inertia::render('ppdb/admin/show', [
            'applicant' => $applicant,
            'classrooms' => $classrooms,
        ]);
    }

    public function setResult(AdminSetResultRequest $request, PpdbApplicant $applicant, SetApplicantResultAction $action): RedirectResponse
    {
        Gate::authorize('setResult', $applicant);

        $action->execute($applicant, $request->status, $request->rejection_notes);

        return back()->with('success', 'Hasil seleksi berhasil ditetapkan.');
    }

    public function verifyDocument(AdminVerifyDocumentRequest $request, PpdbDocument $document, VerifyDocumentAction $action): RedirectResponse
    {
        Gate::authorize('verify', $document->applicant);

        $action->execute($document, $request->status, $request->rejection_notes, $request->user());

        return back()->with('success', 'Dokumen berhasil diverifikasi.');
    }

    public function downloadProof(PpdbApplicant $applicant, GeneratePpdbProofPdfAction $action)
    {
        Gate::authorize('view', $applicant);

        return $action->execute($applicant)->download("Bukti-PPDB-{$applicant->id}.pdf");
    }

    public function exportExcel(Request $request)
    {
        Gate::authorize('viewAny', PpdbApplicant::class);

        $export = new PpdbApplicantsExport(
            search: $request->input('search'),
            status: $request->input('status'),
            waveId: $request->input('wave_id'),
        );

        return Excel::download($export, 'Data-Pendaftar-PPDB-'.now()->format('Ymd').'.xlsx');
    }
}
