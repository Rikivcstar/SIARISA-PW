<?php

declare(strict_types=1);

namespace App\Http\Controllers\Pkl;

use App\Actions\Pkl\CreatePklPeriodAction;
use App\Actions\Pkl\CreatePklPeriodStageAction;
use App\Actions\Pkl\DeletePklPeriodAction;
use App\Actions\Pkl\DeletePklPeriodStageAction;
use App\Actions\Pkl\UpdatePklPeriodAction;
use App\Actions\Pkl\UpdatePklPeriodStageAction;
use App\Actions\Pkl\ValidatePklPeriodStageSchedule;
use App\Http\Controllers\Controller;
use App\Http\Requests\Pkl\StorePklPeriodRequest;
use App\Http\Requests\Pkl\StorePklPeriodStageRequest;
use App\Http\Requests\Pkl\UpdatePklPeriodRequest;
use App\Http\Requests\Pkl\UpdatePklPeriodStageRequest;
use App\Models\AcademicYear;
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

        $periods = PklPeriod::query()
            ->with(['academicYear:id,name,start_date,end_date,is_active', 'stages' => fn ($query) => $query->withCount('applications')])
            ->latest('id')
            ->get()
            ->map(fn (PklPeriod $period): array => [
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
                ]),
            ]);

        return Inertia::render('pkl/periods/index', [
            'periods' => $periods,
            'canManage' => Gate::allows('create', PklPeriod::class),
            'academicYears' => AcademicYear::query()
                ->orderByDesc('start_date')
                ->get(['id', 'name', 'start_date', 'end_date', 'is_active']),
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
}
