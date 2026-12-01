<?php

declare(strict_types=1);

namespace App\Http\Controllers\Pkl;

use App\Actions\Pkl\GenerateCertificatePdfAction;
use App\Enums\PklApplicationStatus;
use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use App\Models\PklApplication;
use App\Models\PklGrade;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class StudentCertificateController extends Controller
{
    /**
     * Student portal for viewing PKL grade breakdown and certificate status.
     */
    public function myGrade(Request $request): Response
    {
        $user = $request->user();
        $student = Student::where('user_id', $user->id)
            ->with(['classroom', 'major'])
            ->first();

        $activeYear = AcademicYear::where('is_active', true)->first();

        $application = null;
        if ($student) {
            $application = PklApplication::where('student_id', $student->id)
                ->where('status', PklApplicationStatus::Approved)
                ->with([
                    'industry',
                    'supervisor.teacher.user',
                    'supervisor.industrySupervisor.user',
                    'grade',
                ])
                ->latest('id')
                ->first();
        }

        return Inertia::render('pkl/my-grade/index', [
            'student' => $student?->load('user'),
            'application' => $application,
            'grade' => $application?->grade,
            'activeYear' => $activeYear,
        ]);
    }

    /**
     * Student download of their official PKL Certificate PDF.
     */
    public function downloadCertificate(Request $request, GenerateCertificatePdfAction $action): HttpResponse
    {
        $user = $request->user();
        $student = Student::where('user_id', $user->id)->firstOrFail();

        $application = PklApplication::where('student_id', $student->id)
            ->where('status', PklApplicationStatus::Approved)
            ->with('grade')
            ->latest('id')
            ->firstOrFail();

        /** @var PklGrade $grade */
        $grade = $application->grade;
        if (! $grade || ! $grade->isCompleted()) {
            abort(403, 'Sertifikat belum dapat diunduh karena penilaian PKL belum lengkap.');
        }

        $pdf = $action->execute($grade);
        $fileName = 'Sertifikat_PKL_'.str_replace(' ', '_', $student->user->name).'.pdf';

        return $pdf->download($fileName);
    }

    /**
     * Admin/Teacher download of any student's PKL Certificate PDF.
     */
    public function adminDownloadCertificate(
        Request $request,
        PklGrade $grade,
        GenerateCertificatePdfAction $action,
    ): HttpResponse {
        if (! $request->user()->can('downloadCertificate', $grade)) {
            abort(403, 'Anda tidak memiliki hak akses untuk mengunduh sertifikat ini.');
        }

        $pdf = $action->execute($grade);
        $studentName = $grade->pklApplication?->student?->user?->name ?? 'Siswa';
        $fileName = 'Sertifikat_PKL_'.str_replace(' ', '_', $studentName).'.pdf';

        return $pdf->download($fileName);
    }
}
