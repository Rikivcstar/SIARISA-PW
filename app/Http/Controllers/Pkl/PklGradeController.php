<?php

declare(strict_types=1);

namespace App\Http\Controllers\Pkl;

use App\Enums\PklApplicationStatus;
use App\Exports\PklGradesExport;
use App\Http\Controllers\Controller;
use App\Http\Requests\Pkl\AdminStoreGradeRequest;
use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\Major;
use App\Models\PklApplication;
use App\Models\PklGrade;
use App\Models\Setting;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;

class PklGradeController extends Controller
{
    /**
     * Admin/Headmaster view of all PKL grades.
     */
    public function index(Request $request): Response
    {
        abort_unless($request->user()?->hasAnyRole(['admin', 'headmaster']), 403);

        $activeYear = AcademicYear::where('is_active', true)->first();

        $search = $request->input('search');
        $majorId = $request->input('major_id');
        $classroomId = $request->input('classroom_id');
        $predicate = $request->input('predicate');
        $status = $request->input('status'); // 'completed', 'partial', 'unrated'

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
            ]);

        if ($activeYear) {
            $query->where('academic_year_id', $activeYear->id);
        }

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->whereHas('student.user', fn ($sub) => $sub->where('name', 'like', "%{$search}%"))
                    ->orWhereHas('student', fn ($sub) => $sub->where('nis', 'like', "%{$search}%"))
                    ->orWhereHas('industry', fn ($sub) => $sub->where('name', 'like', "%{$search}%"));
            });
        }

        if ($majorId) {
            $query->whereHas('student', fn ($q) => $q->where('major_id', $majorId));
        }

        if ($classroomId) {
            $query->whereHas('student', fn ($q) => $q->where('classroom_id', $classroomId));
        }

        if ($predicate) {
            $query->whereHas('grade', fn ($q) => $q->where('predicate', $predicate));
        }

        if ($status === 'completed') {
            $query->whereHas('grade', fn ($q) => $q->whereNotNull('final_grade'));
        } elseif ($status === 'partial') {
            $query->whereHas('grade', fn ($q) => $q->whereNull('final_grade')->where(function ($sub) {
                $sub->whereNotNull('industry_grade')->orWhereNotNull('teacher_grade');
            }));
        } elseif ($status === 'unrated') {
            $query->whereDoesntHave('grade');
        }

        $applications = $query->latest('id')->paginate(15)->withQueryString();

        // Calculate KPI Metrics
        $totalApproved = PklApplication::where('status', PklApplicationStatus::Approved)
            ->when($activeYear, fn ($q) => $q->where('academic_year_id', $activeYear->id))
            ->count();

        $completedCount = PklGrade::whereNotNull('final_grade')
            ->whereHas('pklApplication', function ($q) use ($activeYear) {
                $q->where('status', PklApplicationStatus::Approved)
                    ->when($activeYear, fn ($sub) => $sub->where('academic_year_id', $activeYear->id));
            })->count();

        $averageScore = PklGrade::whereNotNull('final_grade')
            ->whereHas('pklApplication', function ($q) use ($activeYear) {
                $q->where('status', PklApplicationStatus::Approved)
                    ->when($activeYear, fn ($sub) => $sub->where('academic_year_id', $activeYear->id));
            })->avg('final_grade');

        $predicateCounts = [
            'A' => PklGrade::where('predicate', 'A')
                ->whereHas('pklApplication', fn ($q) => $activeYear ? $q->where('academic_year_id', $activeYear->id) : $q)
                ->count(),
            'B' => PklGrade::where('predicate', 'B')
                ->whereHas('pklApplication', fn ($q) => $activeYear ? $q->where('academic_year_id', $activeYear->id) : $q)
                ->count(),
            'C' => PklGrade::where('predicate', 'C')
                ->whereHas('pklApplication', fn ($q) => $activeYear ? $q->where('academic_year_id', $activeYear->id) : $q)
                ->count(),
            'D' => PklGrade::where('predicate', 'D')
                ->whereHas('pklApplication', fn ($q) => $activeYear ? $q->where('academic_year_id', $activeYear->id) : $q)
                ->count(),
        ];

        return Inertia::render('pkl/grades/index', [
            'applications' => $applications,
            'majors' => Major::all(['id', 'name', 'code']),
            'classrooms' => Classroom::all(['id', 'name', 'major_id']),
            'activeYear' => $activeYear,
            'filters' => [
                'search' => $search,
                'major_id' => $majorId,
                'classroom_id' => $classroomId,
                'predicate' => $predicate,
                'status' => $status,
            ],
            'kpi' => [
                'total_students' => $totalApproved,
                'completed_count' => $completedCount,
                'unrated_count' => max(0, $totalApproved - $completedCount),
                'average_score' => $averageScore ? round((float) $averageScore, 2) : 0,
                'predicate_counts' => $predicateCounts,
            ],
        ]);
    }

    /**
     * Admin direct store or override of grades.
     */
    public function adminStore(AdminStoreGradeRequest $request, PklApplication $application): RedirectResponse
    {
        $validated = $request->validated();

        /** @var PklGrade $grade */
        $grade = PklGrade::firstOrNew(['pkl_application_id' => $application->id]);

        if (isset($validated['industry_grade'])) {
            $grade->industry_grade = round((float) $validated['industry_grade'], 2);
        }
        if (isset($validated['teacher_grade'])) {
            $grade->teacher_grade = round((float) $validated['teacher_grade'], 2);
        }
        if (isset($validated['industry_notes'])) {
            $grade->industry_notes = $validated['industry_notes'];
        }
        if (isset($validated['teacher_notes'])) {
            $grade->teacher_notes = $validated['teacher_notes'];
        }
        if (isset($validated['notes'])) {
            $grade->notes = $validated['notes'];
        }

        $grade->calculateFinalGrade();

        if ($grade->isCompleted()) {
            $grade->certificate_date ??= Carbon::today();
            $grade->certificate_number ??= $grade->generateCertificateNumber();
        }

        $grade->save();

        return back()->with('success', "Nilai PKL untuk {$application->student->user->name} berhasil diperbarui.");
    }

    public function exportExcel(Request $request)
    {
        abort_unless($request->user()?->hasAnyRole(['admin', 'headmaster']), 403);

        $export = new PklGradesExport(
            search: $request->input('search'),
            majorId: $request->input('major_id'),
            classroomId: $request->input('classroom_id'),
            predicate: $request->input('predicate'),
            status: $request->input('status'),
        );

        return Excel::download($export, 'Rekap-Nilai-PKL-'.now()->format('Ymd').'.xlsx');
    }

    public function exportPdf(Request $request)
    {
        abort_unless($request->user()?->hasAnyRole(['admin', 'headmaster']), 403);

        $activeYear = AcademicYear::where('is_active', true)->first();

        $applications = (new PklGradesExport(
            search: $request->input('search'),
            majorId: $request->input('major_id'),
            classroomId: $request->input('classroom_id'),
            predicate: $request->input('predicate'),
            status: $request->input('status'),
        ))->query()->get();

        $pdf = Pdf::loadView('pdf.pkl_grades_report', [
            'applications' => $applications,
            'activeYear' => $activeYear,
            'schoolName' => Setting::getValue('school_name', 'SMK Islam Terpadu Ar-Risalah Cariu'),
            'schoolAddress' => Setting::getValue('school_address', 'Cariu, Kab. Bogor, Jawa Barat'),
        ])->setPaper('a4', 'landscape');

        return $pdf->download('Rekap-Nilai-PKL-'.now()->format('Ymd').'.pdf');
    }
}
