<?php

declare(strict_types=1);

namespace App\Http\Controllers\Pkl;

use App\Actions\Pkl\ApprovePklApplicationAction;
use App\Actions\Pkl\ApprovePklPlacementStageAction;
use App\Actions\Pkl\AssignPklSupervisorsAction;
use App\Actions\Pkl\DeletePklApplicationAction;
use App\Actions\Pkl\RejectPklApplicationAction;
use App\Actions\Pkl\SubmitPklApplicationAction;
use App\Enums\PklApplicationStatus;
use App\Enums\PklPeriodStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Pkl\ApprovePklPlacementStageRequest;
use App\Http\Requests\Pkl\AssignSupervisorsRequest;
use App\Http\Requests\Pkl\StorePklApplicationRequest;
use App\Http\Requests\Pkl\StoreSchoolPklPlacementRequest;
use App\Http\Requests\Pkl\VerifyPklApplicationRequest;
use App\Models\AcademicYear;
use App\Models\Industry;
use App\Models\IndustrySupervisor;
use App\Models\Major;
use App\Models\PklApplication;
use App\Models\PklPeriod;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PklApplicationController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', PklApplication::class);

        /** @var User $user */
        $user = $request->user();
        $isStudent = $user->hasRole('student');
        $activeYear = AcademicYear::where('is_active', true)->first();

        // JIKA SISWA: Tampilkan Portal Khusus Siswa
        if ($isStudent) {
            $student = $user->student;
            $pklPeriod = $activeYear
                ? PklPeriod::query()->with([
                    'stages' => fn ($query) => $query->with([
                        'quotas' => fn ($quotas) => $quotas
                            ->where('major_id', $student?->major_id)
                            ->with('industry'),
                    ]),
                ])->where('academic_year_id', $activeYear->id)->first()
                : null;

            $myApplication = null;
            if ($student && $activeYear) {
                $myApplication = PklApplication::where('student_id', $student->id)
                    ->where('academic_year_id', $activeYear->id)
                    ->with([
                        'industry',
                        'academicYear',
                        'periodStage',
                        'placementApprovals.approver',
                        'supervisor.teacher.user',
                        'supervisor.industrySupervisor.user',
                    ])
                    ->first();
            }

            $availableIndustries = Industry::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'address', 'city', 'phone', 'email', 'contact_person', 'contact_phone']);
            $stageIds = $pklPeriod?->stages->pluck('id')->all() ?? [];
            $occupiedByQuota = $stageIds === [] || ! $student
                ? collect()
                : PklApplication::query()->whereIn('pkl_period_stage_id', $stageIds)
                    ->whereIn('status', ['submitted', 'approved'])
                    ->whereHas('student', fn ($query) => $query->where('major_id', $student->major_id))
                    ->selectRaw('pkl_period_stage_id, industry_id, COUNT(*) AS occupied')
                    ->groupBy('pkl_period_stage_id', 'industry_id')
                    ->get()
                    ->mapWithKeys(fn ($row): array => ["{$row->pkl_period_stage_id}:{$row->industry_id}" => (int) $row->occupied]);

            return Inertia::render('pkl/applications/index', [
                'isStudent' => true,
                'student' => $student?->load(['major', 'classroom']),
                'myApplication' => $myApplication,
                'availableIndustries' => $availableIndustries,
                'periodStatus' => $pklPeriod?->status->value,
                'availableStages' => $pklPeriod?->status === PklPeriodStatus::Open
                    ? $pklPeriod->stages->filter(fn ($stage): bool => $stage->ends_on->gte(today()))->map(fn ($stage): array => [
                        'id' => $stage->id,
                        'name' => $stage->name,
                        'starts_on' => $stage->starts_on->toDateString(),
                        'ends_on' => $stage->ends_on->toDateString(),
                        'quotas' => $stage->quotas
                            ->filter(fn ($quota): bool => $quota->industry?->is_active
                                && $quota->quota > $occupiedByQuota->get("{$stage->id}:{$quota->industry_id}", 0))
                            ->map(fn ($quota): array => [
                                'industry_id' => $quota->industry_id,
                                'remaining' => max(0, $quota->quota - $occupiedByQuota->get("{$stage->id}:{$quota->industry_id}", 0)),
                            ])->values(),
                    ])->values()
                    : [],
                'activeYear' => $activeYear,
                'canProposeSchoolPlacement' => $user->hasRole('admin'),
            ]);
        }

        // JIKA ADMIN / GURU / KEPSEK: Tampilkan Manajemen Penempatan PKL
        $isTeacher = $user->hasRole('teacher');
        $teacherId = $isTeacher ? Teacher::where('user_id', $user->id)->value('id') : null;
        $scopeToSupervised = function (Builder $query) use ($isTeacher, $teacherId): void {
            if (! $isTeacher) {
                return;
            }

            if ($teacherId === null) {
                $query->whereRaw('1 = 0');

                return;
            }

            $query->whereHas('supervisor', fn ($supervisor) => $supervisor->where('teacher_id', $teacherId));
        };

        $search = $request->string('search')->trim()->toString();
        $status = $request->string('status')->trim()->toString();
        $majorId = $request->integer('major_id');
        $industryId = $request->integer('industry_id');

        $query = PklApplication::query()
            ->with([
                'student.user',
                'student.major',
                'student.classroom',
                'industry',
                'academicYear',
                'periodStage',
                'placementApprovals.approver',
                'supervisor.teacher.user',
                'supervisor.industrySupervisor.user',
            ])
            ->when($activeYear, fn ($q) => $q->where('academic_year_id', $activeYear->id))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->when($industryId > 0, fn ($q) => $q->where('industry_id', $industryId))
            ->when($majorId > 0, function ($q) use ($majorId): void {
                $q->whereHas('student', fn ($s) => $s->where('major_id', $majorId));
            })
            ->when($search !== '', function ($q) use ($search): void {
                $q->whereHas('student', function ($s) use ($search): void {
                    $s->where('nis', 'like', "%{$search}%")
                        ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%"));
                })->orWhereHas('industry', fn ($ind) => $ind->where('name', 'like', "%{$search}%"));
            });

        $scopeToSupervised($query);

        // Hitung metrik KPI
        $kpiBase = PklApplication::query()
            ->when($activeYear, fn ($q) => $q->where('academic_year_id', $activeYear->id));

        $scopeToSupervised($kpiBase);

        $kpi = [
            'total' => (clone $kpiBase)->count(),
            'submitted' => (clone $kpiBase)->where('status', PklApplicationStatus::Submitted)->count(),
            'approved' => (clone $kpiBase)->where('status', PklApplicationStatus::Approved)->count(),
            'rejected' => (clone $kpiBase)->where('status', PklApplicationStatus::Rejected)->count(),
            'no_supervisor' => (clone $kpiBase)->where('status', PklApplicationStatus::Approved)
                ->whereDoesntHave('supervisor', fn ($s) => $s->whereNotNull('teacher_id'))->count(),
        ];

        $applications = $query->latest('id')->paginate(15)->withQueryString();

        $majors = Major::orderBy('code')->get(['id', 'name', 'code']);
        $industries = Industry::where('is_active', true)->orderBy('name')->get(['id', 'name', 'city']);
        $canManagePlacement = $user->hasAnyRole(['admin', 'headmaster']);
        $teachers = $canManagePlacement ? Teacher::with('user')->get() : collect();
        $industrySupervisors = $canManagePlacement ? IndustrySupervisor::with(['user', 'industry'])->get() : collect();
        $students = $canManagePlacement
            ? Student::query()->where('status', 'active')
                ->when($activeYear, fn ($query) => $query->whereDoesntHave('pklApplications', fn ($applications) => $applications
                    ->where('academic_year_id', $activeYear->id)->whereIn('status', ['submitted', 'approved'])))
                ->with(['user', 'major'])->orderBy('nis')->get()
            : collect();
        $activePklPeriod = $activeYear
            ? PklPeriod::query()->where('academic_year_id', $activeYear->id)->where('status', PklPeriodStatus::Open)->with([
                'stages' => fn ($stages) => $stages->whereDate('ends_on', '>=', today())->with([
                    'quotas' => fn ($quotas) => $quotas->with(['industry', 'major']),
                ]),
            ])->first()
            : null;
        $placementStageIds = $activePklPeriod?->stages->pluck('id')->all() ?? [];
        $occupiedForPlacement = $placementStageIds === [] ? collect() : PklApplication::query()
            ->join('students', 'students.id', '=', 'pkl_applications.student_id')
            ->whereIn('pkl_applications.pkl_period_stage_id', $placementStageIds)
            ->whereIn('pkl_applications.status', ['submitted', 'approved'])
            ->selectRaw('pkl_applications.pkl_period_stage_id, pkl_applications.industry_id, students.major_id, COUNT(*) AS occupied')
            ->groupBy('pkl_applications.pkl_period_stage_id', 'pkl_applications.industry_id', 'students.major_id')
            ->get()
            ->mapWithKeys(fn ($row): array => ["{$row->pkl_period_stage_id}:{$row->industry_id}:{$row->major_id}" => (int) $row->occupied]);

        return Inertia::render('pkl/applications/index', [
            'isStudent' => false,
            'applications' => $applications,
            'kpi' => $kpi,
            'majors' => $majors,
            'industries' => $industries,
            'teachers' => $teachers,
            'industrySupervisors' => $industrySupervisors,
            'students' => $students,
            'placementStages' => $activePklPeriod?->stages->map(fn ($stage): array => [
                'id' => $stage->id,
                'name' => $stage->name,
                'starts_on' => $stage->starts_on->toDateString(),
                'ends_on' => $stage->ends_on->toDateString(),
                'quotas' => $stage->quotas->filter(fn ($quota): bool => $quota->industry?->is_active)
                    ->map(fn ($quota): array => [
                        'industry_id' => $quota->industry_id,
                        'major_id' => $quota->major_id,
                        'remaining' => max(0, $quota->quota - $occupiedForPlacement->get("{$stage->id}:{$quota->industry_id}:{$quota->major_id}", 0)),
                    ])->values(),
            ])->values() ?? [],
            'userRoles' => $user->getRoleNames()->values(),
            'activeYear' => $activeYear,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'major_id' => $majorId > 0 ? $majorId : '',
                'industry_id' => $industryId > 0 ? $industryId : '',
            ],
        ]);
    }

    public function store(
        StorePklApplicationRequest $request,
        SubmitPklApplicationAction $action
    ): RedirectResponse {
        /** @var User $user */
        $user = $request->user();

        if ($user->hasRole('student')) {
            $student = $user->student;
            if (! $student) {
                return redirect()->back()->with('error', 'Data profil siswa Anda tidak ditemukan.');
            }
            $studentId = $student->id;
        } else {
            $studentId = (int) $request->input('student_id');
        }

        $action->execute($studentId, $request->validated());

        return redirect()->route('pkl.applications.index')
            ->with('success', $user->hasRole('admin')
                ? 'Usulan penempatan sekolah berhasil dikirim untuk persetujuan Kepala Sekolah.'
                : 'Pengajuan tempat PKL berhasil dikirim dan menunggu verifikasi.');
    }

    public function verify(
        VerifyPklApplicationRequest $request,
        PklApplication $application,
        ApprovePklApplicationAction $approveAction,
        RejectPklApplicationAction $rejectAction
    ): RedirectResponse {
        $status = $request->string('status')->toString();

        if ($status === 'approved') {
            $approveAction->execute($application, $request->validated());
            $message = "Pengajuan PKL {$application->student->user->name} diteruskan untuk persetujuan Kepala Sekolah.";
        } else {
            $reason = $request->string('rejection_reason')->toString();
            $rejectAction->execute($application, $reason);
            $message = "Pengajuan PKL {$application->student->user->name} telah ditolak.";
        }

        return redirect()->route('pkl.applications.index')
            ->with('success', $message);
    }

    public function assignSupervisors(
        AssignSupervisorsRequest $request,
        PklApplication $application,
        AssignPklSupervisorsAction $action
    ): RedirectResponse {
        $action->execute($application, $request->validated());

        return redirect()->route('pkl.applications.index')
            ->with('success', "Pembimbing PKL untuk {$application->student->user->name} berhasil ditetapkan.");
    }

    public function approvePlacementStage(
        ApprovePklPlacementStageRequest $request,
        PklApplication $application,
        ApprovePklPlacementStageAction $action
    ): RedirectResponse {
        $action->execute($application, $request->user(), $request->validated('decision'), $request->validated('note'));

        return to_route('pkl.applications.index')->with('success', 'Keputusan persetujuan penempatan berhasil dicatat.');
    }

    public function proposeSchoolPlacement(
        StoreSchoolPklPlacementRequest $request,
        SubmitPklApplicationAction $action
    ): RedirectResponse {
        $data = $request->validated();
        $action->execute((int) $data['student_id'], $data, 'school', (int) $request->user()->id);

        return to_route('pkl.applications.index')->with('success', 'Usulan penempatan sekolah dikirim untuk persetujuan Kepala Sekolah.');
    }

    public function destroy(
        PklApplication $application,
        DeletePklApplicationAction $action
    ): RedirectResponse {
        Gate::authorize('delete', $application);

        $studentName = $application->student->user->name ?? 'Siswa';
        $action->execute($application);

        return redirect()->route('pkl.applications.index')
            ->with('success', "Berkas pengajuan PKL {$studentName} berhasil dibatalkan.");
    }
}
