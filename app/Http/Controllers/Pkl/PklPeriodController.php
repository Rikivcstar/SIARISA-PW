<?php

declare(strict_types=1);

namespace App\Http\Controllers\Pkl;

use App\Actions\Pkl\CreatePklPeriodAction;
use App\Actions\Pkl\CreatePklPeriodStageAction;
use App\Actions\Pkl\DeletePklPeriodAction;
use App\Actions\Pkl\DeletePklPeriodStageAction;
use App\Actions\Pkl\SetPklStageQuotaAction;
use App\Actions\Pkl\UpdatePklPeriodAction;
use App\Actions\Pkl\UpdatePklPeriodStageAction;
use App\Actions\Pkl\ValidatePklPeriodStageSchedule;
use App\Http\Controllers\Controller;
use App\Http\Requests\Pkl\StorePklPeriodRequest;
use App\Http\Requests\Pkl\StorePklPeriodStageRequest;
use App\Http\Requests\Pkl\StorePklStageQuotaRequest;
use App\Http\Requests\Pkl\UpdatePklPeriodRequest;
use App\Http\Requests\Pkl\UpdatePklPeriodStageRequest;
use App\Models\AcademicYear;
use App\Models\Industry;
use App\Models\Major;
use App\Models\PklApplication;
use App\Models\PklPeriod;
use App\Models\PklPeriodStage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PklPeriodController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', PklPeriod::class);

        $periodModels = PklPeriod::query()
            ->with([
                'academicYear:id,name,start_date,end_date,is_active',
                'stages' => fn ($query) => $query->withCount('applications')->with(['quotas.industry', 'quotas.major']),
            ])
            ->latest('id')
            ->get();
        $stageIds = $periodModels->flatMap(fn (PklPeriod $period) => $period->stages->pluck('id'))->all();
        $occupiedByQuota = $stageIds === [] ? collect() : PklApplication::query()
            ->join('students', 'students.id', '=', 'pkl_applications.student_id')
            ->whereIn('pkl_applications.pkl_period_stage_id', $stageIds)
            ->whereIn('pkl_applications.status', ['submitted', 'approved'])
            ->selectRaw('pkl_applications.pkl_period_stage_id, pkl_applications.industry_id, students.major_id, COUNT(*) AS occupied')
            ->groupBy('pkl_applications.pkl_period_stage_id', 'pkl_applications.industry_id', 'students.major_id')
            ->get()
            ->mapWithKeys(fn ($row): array => ["{$row->pkl_period_stage_id}:{$row->industry_id}:{$row->major_id}" => (int) $row->occupied]);

        $periods = $periodModels->map(fn (PklPeriod $period): array => [
            'id' => $period->id,
            'name' => $period->name,
            'status' => $period->status->value,
            'academic_year_id' => $period->academic_year_id,
            'academic_year' => [
                'id' => $period->academicYear->id,
                'name' => $period->academicYear->name,
                'start_date' => $period->academicYear->start_date->toDateString(),
                'end_date' => $period->academicYear->end_date->toDateString(),
                'is_active' => $period->academicYear->is_active,
            ],
            'stages' => $period->stages->map(fn (PklPeriodStage $stage): array => [
                'id' => $stage->id,
                'name' => $stage->name,
                'starts_on' => $stage->starts_on->toDateString(),
                'ends_on' => $stage->ends_on->toDateString(),
                'applications_count' => $stage->applications_count,
                'quotas' => $stage->quotas->map(fn ($quota): array => [
                    'id' => $quota->id,
                    'industry_id' => $quota->industry_id,
                    'industry_name' => $quota->industry->name,
                    'major_id' => $quota->major_id,
                    'major_name' => $quota->major->name,
                    'quota' => $quota->quota,
                    'occupied' => $occupiedByQuota->get("{$stage->id}:{$quota->industry_id}:{$quota->major_id}", 0),
                ])->values(),
            ]),
        ]);

        return Inertia::render('pkl/periods/index', [
            'periods' => $periods,
            'canManage' => Gate::allows('create', PklPeriod::class),
            'academicYears' => AcademicYear::query()
                ->orderByDesc('start_date')
                ->get(['id', 'name', 'start_date', 'end_date', 'is_active']),
            'industries' => Industry::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'majors' => Major::query()->orderBy('code')->get(['id', 'name', 'code']),
        ]);
    }

    public function store(StorePklPeriodRequest $request, CreatePklPeriodAction $action): RedirectResponse
    {
        $action->execute($request->validated());

        return to_route('pkl.periods.index')->with('success', 'Periode PKL berhasil dibuat.');
    }

    public function update(
        UpdatePklPeriodRequest $request,
        PklPeriod $pklPeriod,
        UpdatePklPeriodAction $action
    ): RedirectResponse {
        $action->execute($pklPeriod, $request->validated());

        return to_route('pkl.periods.index')->with('success', 'Periode PKL berhasil diperbarui.');
    }

    public function destroy(PklPeriod $pklPeriod, DeletePklPeriodAction $action): RedirectResponse
    {
        Gate::authorize('delete', $pklPeriod);
        $action->execute($pklPeriod);

        return to_route('pkl.periods.index')->with('success', 'Periode PKL berhasil dihapus.');
    }

    public function storeStage(
        StorePklPeriodStageRequest $request,
        PklPeriod $pklPeriod,
        CreatePklPeriodStageAction $action,
        ValidatePklPeriodStageSchedule $validator
    ): RedirectResponse {
        $action->execute($pklPeriod, $request->validated(), $validator);

        return to_route('pkl.periods.index')->with('success', 'Gelombang PKL berhasil ditambahkan.');
    }

    public function updateStage(
        UpdatePklPeriodStageRequest $request,
        PklPeriod $pklPeriod,
        PklPeriodStage $stage,
        UpdatePklPeriodStageAction $action,
        ValidatePklPeriodStageSchedule $validator
    ): RedirectResponse {
        $action->execute($pklPeriod, $stage, $request->validated(), $validator);

        return to_route('pkl.periods.index')->with('success', 'Gelombang PKL berhasil diperbarui.');
    }

    public function destroyStage(
        PklPeriod $pklPeriod,
        PklPeriodStage $stage,
        DeletePklPeriodStageAction $action
    ): RedirectResponse {
        Gate::authorize('update', $pklPeriod);
        $action->execute($pklPeriod, $stage);

        return to_route('pkl.periods.index')->with('success', 'Gelombang PKL berhasil dihapus.');
    }

    public function storeQuota(
        StorePklStageQuotaRequest $request,
        PklPeriod $pklPeriod,
        PklPeriodStage $stage,
        SetPklStageQuotaAction $action
    ): RedirectResponse {
        abort_unless($stage->pkl_period_id === $pklPeriod->id, 404);
        $data = $request->validated();
        $action->execute($stage, (int) $data['industry_id'], (int) $data['major_id'], (int) $data['quota']);

        return to_route('pkl.periods.index')->with('success', 'Kuota mitra untuk gelombang berhasil disimpan.');
    }
}
