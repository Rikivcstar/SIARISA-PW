<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\JournalStatus;
use App\Enums\PklApplicationStatus;
use App\Models\AcademicYear;
use App\Models\Industry;
use App\Models\Journal;
use App\Models\PklApplication;
use App\Models\PpdbApplicant;
use App\Models\PpdbWave;
use App\Models\Student;
use App\Models\Teacher;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $activeYear = AcademicYear::where('is_active', true)->first();

        $stats = [];
        $recentApplications = [];
        $recentJournals = [];
        $myApplication = null;
        $myPpdbApplication = null;
        $activePpdbWave = null;
        $applicationTrend = ['labels' => [], 'values' => []];
        $applicationStatuses = ['labels' => ['Diajukan', 'Disetujui', 'Ditolak'], 'values' => [0, 0, 0]];

        if ($user->hasRole('admin') || $user->hasRole('headmaster')) {
            $endMonth = Carbon::now()->startOfMonth();
            $startMonth = $endMonth->copy()->subMonths(5);
            $months = collect(range(0, 5))->map(fn (int $offset) => $startMonth->copy()->addMonths($offset));
            $monthlyCounts = PklApplication::query()
                ->whereBetween('created_at', [$startMonth, $endMonth->copy()->endOfMonth()])
                ->get(['id', 'created_at'])
                ->groupBy(fn (PklApplication $app) => $app->created_at?->format('Y-m') ?? '');
            $applicationTrend = [
                'labels' => $months->map(fn (Carbon $month) => $month->translatedFormat('M'))->all(),
                'values' => $months->map(fn (Carbon $month) => $monthlyCounts->get($month->format('Y-m'))?->count() ?? 0)->all(),
            ];

            $statusCounts = PklApplication::query()
                ->when($activeYear, fn ($query) => $query->where('academic_year_id', $activeYear->id))
                ->selectRaw('status, COUNT(*) as total')
                ->groupBy('status')
                ->pluck('total', 'status');
            $applicationStatuses['values'] = [
                (int) ($statusCounts->get(PklApplicationStatus::Submitted->value) ?? 0),
                (int) ($statusCounts->get(PklApplicationStatus::Approved->value) ?? 0),
                (int) ($statusCounts->get(PklApplicationStatus::Rejected->value) ?? 0),
            ];

            $stats = [
                'total_students' => Student::count(),
                'total_industries' => Industry::where('is_active', true)->count(),
                'total_teachers' => Teacher::count(),
                'active_pkl' => PklApplication::where('status', PklApplicationStatus::Approved)->count(),
                'pending_pkl' => PklApplication::where('status', PklApplicationStatus::Submitted)->count(),
                'pending_journals' => Journal::where('status', JournalStatus::Pending)->count(),
                'ppdb_total' => PpdbApplicant::count(),
                'ppdb_accepted' => PpdbApplicant::where('status', 'accepted')->count(),
                'ppdb_re_registered' => PpdbApplicant::where('status', 're_registered')->count(),
            ];

            $recentApplications = PklApplication::with(['student.user', 'student.major', 'industry'])
                ->latest()
                ->take(5)
                ->get()
                ->map(fn ($app) => [
                    'id' => $app->id,
                    'student_name' => $app->student?->user?->name ?? '-',
                    'student_nis' => $app->student?->nis ?? '-',
                    'major_code' => $app->student?->major?->code ?? '-',
                    'industry_name' => $app->industry?->name ?? '-',
                    'status' => $app->status->value,
                    'status_label' => $app->status->label(),
                    'status_color' => $app->status->color(),
                    'created_at' => $app->created_at?->diffForHumans() ?? '-',
                ]);
        } elseif ($user->hasRole('student')) {
            $student = $user->student;
            if ($student) {
                $myApplication = PklApplication::with(['industry', 'supervisor.teacher.user', 'supervisor.industrySupervisor.user', 'grade'])
                    ->where('student_id', $student->id)
                    ->latest()
                    ->first();
            }
        } elseif ($user->hasRole('applicant')) {
            $activePpdbWave = PpdbWave::where('is_active', true)->first(['id', 'name', 'open_at', 'close_at']);
            $myPpdbApplication = PpdbApplicant::with(['wave:id,name', 'majorChoice1:id,name,code'])
                ->where('user_id', $user->id)
                ->latest()
                ->first();
        }

        return Inertia::render('dashboard', [
            'stats' => $stats,
            'applicationTrend' => $applicationTrend,
            'applicationStatuses' => $applicationStatuses,
            'recentApplications' => $recentApplications,
            'myPpdbApplication' => $myPpdbApplication ? [
                'id' => $myPpdbApplication->id,
                'full_name' => $myPpdbApplication->full_name,
                'status' => $myPpdbApplication->status->value,
                'status_label' => $myPpdbApplication->status->label(),
                'wave_name' => $myPpdbApplication->wave?->name,
                'major_name' => $myPpdbApplication->majorChoice1?->name,
            ] : null,
            'activePpdbWave' => $activePpdbWave,
            'activeYear' => $activeYear ? [
                'id' => $activeYear->id,
                'name' => $activeYear->name,
            ] : null,
        ]);
    }
}
