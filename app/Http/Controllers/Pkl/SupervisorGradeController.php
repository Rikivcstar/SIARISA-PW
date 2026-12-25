<?php

declare(strict_types=1);

namespace App\Http\Controllers\Pkl;

use App\Actions\Pkl\SubmitTeacherGradeAction;
use App\Enums\PklApplicationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Pkl\StoreTeacherGradeRequest;
use App\Models\AcademicYear;
use App\Models\PklApplication;
use App\Models\Teacher;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SupervisorGradeController extends Controller
{
    /**
     * List students assigned to the authenticated teacher and their grade status.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user?->hasAnyRole(['admin', 'headmaster', 'teacher']), 403);

        $teacher = Teacher::where('user_id', $user->id)->first();
        $activeYear = AcademicYear::where('is_active', true)->first();

        $query = PklApplication::query()
            ->where('status', PklApplicationStatus::Approved)
            ->with([
                'student.user',
                'student.classroom',
                'student.major',
                'industry',
                'supervisor.industrySupervisor.user',
                'grade',
            ]);

        if ($user->hasRole('teacher')) {
            if ($teacher) {
                $query->whereHas('supervisor', fn ($q) => $q->where('teacher_id', $teacher->id));
            } else {
                $query->whereRaw('1 = 0');
            }
        }

        if ($activeYear) {
            $query->where('academic_year_id', $activeYear->id);
        }

        $applications = $query->latest('id')->paginate(15);

        return Inertia::render('pkl/supervisor/grades', [
            'applications' => $applications,
            'activeYear' => $activeYear,
        ]);
    }

    /**
     * Submit or update teacher evaluation grade (40%).
     */
    public function store(
        StoreTeacherGradeRequest $request,
        PklApplication $application,
        SubmitTeacherGradeAction $action,
    ): RedirectResponse {
        $validated = $request->validated();

        $action->execute(
            $application,
            (float) $validated['grade'],
            $validated['notes'] ?? null,
        );

        return back()->with('success', 'Nilai pembimbing sekolah berhasil disimpan.');
    }
}
