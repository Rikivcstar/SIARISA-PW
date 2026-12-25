<?php

declare(strict_types=1);

namespace App\Http\Controllers\Pkl;

use App\Actions\Pkl\SubmitIndustryGradeAction;
use App\Enums\PklApplicationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Pkl\StoreIndustryGradeRequest;
use App\Models\AcademicYear;
use App\Models\IndustrySupervisor;
use App\Models\PklApplication;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class IndustryGradeController extends Controller
{
    /**
     * List students placed in the authenticated industry supervisor's company.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user?->hasAnyRole(['admin', 'headmaster', 'industry_supervisor']), 403);

        $industrySupervisor = IndustrySupervisor::where('user_id', $user->id)->first();
        $activeYear = AcademicYear::where('is_active', true)->first();

        $query = PklApplication::query()
            ->where('status', PklApplicationStatus::Approved)
            ->with([
                'student.user',
                'student.classroom',
                'student.major',
                'industry',
                'supervisor.teacher.user',
                'grade',
            ]);

        if ($user->hasRole('industry_supervisor')) {
            if ($industrySupervisor) {
                $query->where(function ($q) use ($industrySupervisor) {
                    $q->where('industry_id', $industrySupervisor->industry_id)
                        ->orWhereHas('supervisor', fn ($sub) => $sub->where('industry_supervisor_id', $industrySupervisor->id));
                });
            } else {
                $query->whereRaw('1 = 0');
            }
        }

        if ($activeYear) {
            $query->where('academic_year_id', $activeYear->id);
        }

        $applications = $query->latest('id')->paginate(15);

        return Inertia::render('pkl/industry/grades', [
            'applications' => $applications,
            'activeYear' => $activeYear,
            'industrySupervisor' => $industrySupervisor?->load('industry'),
        ]);
    }

    /**
     * Submit or update industry evaluation grade (60%).
     */
    public function store(
        StoreIndustryGradeRequest $request,
        PklApplication $application,
        SubmitIndustryGradeAction $action,
    ): RedirectResponse {
        $validated = $request->validated();

        $action->execute(
            $application,
            (float) $validated['grade'],
            $validated['notes'] ?? null,
        );

        return back()->with('success', 'Nilai pembimbing lapangan industri (60%) berhasil disimpan.');
    }
}
