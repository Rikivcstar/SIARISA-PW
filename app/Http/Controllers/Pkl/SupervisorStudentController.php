<?php

declare(strict_types=1);

namespace App\Http\Controllers\Pkl;

use App\Enums\PklApplicationStatus;
use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use App\Models\IndustrySupervisor;
use App\Models\PklApplication;
use App\Models\Teacher;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SupervisorStudentController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user->hasAnyRole(['admin', 'teacher', 'industry_supervisor', 'headmaster']), 403);

        $activeYear = AcademicYear::where('is_active', true)->first();
        $isIndustry = $user->hasRole('industry_supervisor');

        $query = PklApplication::query()
            ->where('status', PklApplicationStatus::Approved)
            ->with([
                'student.user',
                'student.classroom',
                'student.major',
                'industry',
                'supervisor.teacher.user',
                'supervisor.industrySupervisor.user',
                'grade',
            ])
            ->withCount(['attendances', 'journals']);

        if ($user->hasRole('teacher')) {
            $teacher = Teacher::where('user_id', $user->id)->first();
            if ($teacher) {
                $query->whereHas('supervisor', fn ($q) => $q->where('teacher_id', $teacher->id));
            } else {
                $query->whereRaw('1 = 0');
            }
        } elseif ($isIndustry) {
            $industrySupervisor = IndustrySupervisor::where('user_id', $user->id)->first();
            if ($industrySupervisor) {
                $query->where(function ($q) use ($industrySupervisor): void {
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

        $applications = $query->latest('id')->paginate(15)->withQueryString();

        return Inertia::render('pkl/supervisor/students', [
            'applications' => $applications,
            'activeYear'   => $activeYear,
            'mode'         => $isIndustry ? 'industry' : 'teacher',
        ]);
    }
}
