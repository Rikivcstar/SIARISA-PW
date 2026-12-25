<?php

declare(strict_types=1);

namespace App\Http\Controllers\Pkl;

use App\Actions\Pkl\ReviewPklReportAction;
use App\Actions\Pkl\SubmitPklReportAction;
use App\Enums\PklApplicationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Pkl\ReviewPklReportRequest;
use App\Http\Requests\Pkl\StorePklReportRequest;
use App\Models\AcademicYear;
use App\Models\PklApplication;
use App\Models\PklReport;
use App\Models\Teacher;
use App\Models\User;
use App\Notifications\SiarisaDatabaseNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', PklReport::class);

        /** @var User $user */
        $user = $request->user();
        $activeYear = AcademicYear::where('is_active', true)->first();

        $query = PklApplication::query()
            ->where('status', PklApplicationStatus::Approved)
            ->with([
                'student.user',
                'student.classroom',
                'student.major',
                'industry',
                'supervisor.teacher.user',
                'report.reviewer',
            ]);

        if ($activeYear) {
            $query->where('academic_year_id', $activeYear->id);
        }

        if ($user->hasRole('student')) {
            $query->whereHas('student', fn ($q) => $q->where('user_id', $user->id));
        } elseif ($user->hasRole('teacher')) {
            $teacher = Teacher::where('user_id', $user->id)->first();
            if ($teacher) {
                $query->whereHas('supervisor', fn ($q) => $q->where('teacher_id', $teacher->id));
            } else {
                $query->whereRaw('1 = 0');
            }
        }

        $applications = $query->latest('id')->paginate(15)->withQueryString();

        return Inertia::render('pkl/reports/index', [
            'applications' => $applications,
            'activeYear' => $activeYear,
        ]);
    }

    public function store(StorePklReportRequest $request, SubmitPklReportAction $action): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $activeYear = AcademicYear::where('is_active', true)->first();

        $application = PklApplication::query()
            ->where('status', PklApplicationStatus::Approved)
            ->when($activeYear, fn ($q) => $q->where('academic_year_id', $activeYear->id))
            ->whereHas('student', fn ($q) => $q->where('user_id', $user->id))
            ->first();

        if (! $application) {
            return back()->with('error', 'Anda belum memiliki tempat PKL yang disetujui untuk mengunggah laporan akhir.');
        }

        $action->execute($application, $request->file('file'));

        return back()->with('success', 'Laporan akhir PKL berhasil diunggah dan menunggu peninjauan.');
    }

    public function review(
        ReviewPklReportRequest $request,
        PklReport $report,
        ReviewPklReportAction $action,
    ): RedirectResponse {
        $validated = $request->validated();

        $report = $action->execute(
            $report,
            $validated['status'],
            $validated['review_notes'] ?? null,
            $request->user(),
        );

        $report->loadMissing('pklApplication.student.user');
        $isApproved = $report->status->value === 'approved';
        $report->pklApplication->student->user->notify(new SiarisaDatabaseNotification(
            title: $isApproved ? 'Laporan Akhir PKL Disetujui' : 'Laporan Akhir PKL Perlu Revisi',
            message: 'Laporan akhir PKL Anda '.($isApproved ? 'telah disetujui.' : 'perlu diperbaiki: '.($report->review_notes ?? '-')),
            url: '/pkl/reports',
            category: 'pkl',
            tone: $isApproved ? 'success' : 'warning',
        ));

        return back()->with('success', $isApproved
            ? 'Laporan akhir PKL siswa berhasil disetujui.'
            : 'Laporan akhir PKL siswa ditolak dengan catatan revisi.');
    }

    public function download(Request $request, PklReport $report): StreamedResponse
    {
        Gate::authorize('view', $report);

        abort_unless(Storage::disk('local')->exists($report->file_path), 404);

        return Storage::disk('local')->download($report->file_path, $report->original_name);
    }
}
