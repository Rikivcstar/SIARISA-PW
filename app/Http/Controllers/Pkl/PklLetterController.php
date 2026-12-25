<?php

declare(strict_types=1);

namespace App\Http\Controllers\Pkl;

use App\Enums\AttendanceStatus;
use App\Enums\JournalStatus;
use App\Enums\PklApplicationStatus;
use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use App\Models\PklApplication;
use App\Models\Setting;
use App\Models\Teacher;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Gate;

class PklLetterController extends Controller
{
    /**
     * Download Surat Pengantar Permohonan PKL (PDF) untuk diajukan ke DUDI.
     */
    public function coverLetter(PklApplication $application): Response
    {
        Gate::authorize('view', $application);

        abort_if(
            $application->status === PklApplicationStatus::Rejected,
            422,
            'Surat pengantar tidak tersedia untuk pengajuan yang ditolak.'
        );

        $application->load([
            'student.user',
            'student.major',
            'student.classroom',
            'industry',
            'academicYear',
            'periodStage',
        ]);

        $now = Carbon::now();
        $letterNumber = sprintf(
            '421.5/%03d-PKL/%s/%d',
            $application->id,
            $this->romanMonth($now->month),
            $now->year
        );

        $pdf = Pdf::loadView('pdf.pkl_cover_letter', [
            ...$this->schoolMeta(),
            'application' => $application,
            'letterNumber' => $letterNumber,
            'issuedDate' => $now->locale('id')->translatedFormat('d F Y'),
        ])->setPaper('a4', 'portrait');

        $studentSlug = str($application->student?->nis ?? (string) $application->id)->slug()->toString();

        return $pdf->download("Surat-Pengantar-PKL-{$studentSlug}.pdf");
    }

    /**
     * Download Surat Tugas Pembimbing & Penempatan Siswa PKL (PDF).
     */
    public function assignmentLetter(PklApplication $application): Response
    {
        Gate::authorize('view', $application);

        abort_unless(
            $application->status === PklApplicationStatus::Approved,
            422,
            'Surat tugas hanya dapat dicetak setelah pengajuan PKL disetujui.'
        );

        $application->load([
            'student.user',
            'student.major',
            'student.classroom',
            'industry',
            'academicYear',
            'periodStage',
            'supervisor.teacher.user',
            'supervisor.industrySupervisor.user',
        ]);

        $now = Carbon::now();
        $letterNumber = sprintf(
            '800/%03d-ST.PKL/%s/%d',
            $application->id,
            $this->romanMonth($now->month),
            $now->year
        );

        $pdf = Pdf::loadView('pdf.pkl_assignment_letter', [
            ...$this->schoolMeta(),
            'application' => $application,
            'letterNumber' => $letterNumber,
            'issuedDate' => $now->locale('id')->translatedFormat('d F Y'),
        ])->setPaper('a4', 'portrait');

        $studentSlug = str($application->student?->nis ?? (string) $application->id)->slug()->toString();

        return $pdf->download("Surat-Tugas-PKL-{$studentSlug}.pdf");
    }

    /**
     * Download Buku Jurnal / Logbook Kegiatan & Rekap Presensi PKL Siswa (PDF).
     */
    public function logbook(PklApplication $application): Response
    {
        Gate::authorize('view', $application);

        abort_unless(
            $application->status === PklApplicationStatus::Approved,
            422,
            'Logbook PKL hanya dapat dicetak setelah pengajuan PKL disetujui.'
        );

        $application->load([
            'student.user',
            'student.major',
            'student.classroom',
            'industry',
            'academicYear',
            'periodStage',
            'supervisor.teacher.user',
            'supervisor.industrySupervisor.user',
            'journals' => fn ($q) => $q->orderBy('date')->orderBy('id'),
            'attendances' => fn ($q) => $q->orderBy('date'),
        ]);

        $attendances = $application->attendances;
        $totalAttendance = $attendances->count();
        $presentCount = $attendances->where('status', AttendanceStatus::Present)->count();

        $attendanceSummary = [
            'total' => $totalAttendance,
            'present' => $presentCount,
            'permission' => $attendances->where('status', AttendanceStatus::Permission)->count(),
            'sick' => $attendances->where('status', AttendanceStatus::Sick)->count(),
            'absent' => $attendances->where('status', AttendanceStatus::Absent)->count(),
            'rate' => $totalAttendance > 0 ? round(($presentCount / $totalAttendance) * 100, 1) : 0,
        ];

        $journalSummary = [
            'total' => $application->journals->count(),
            'validated' => $application->journals->where('status', JournalStatus::Validated)->count(),
            'pending' => $application->journals->where('status', JournalStatus::Pending)->count(),
            'rejected' => $application->journals->where('status', JournalStatus::Rejected)->count(),
        ];

        $pdf = Pdf::loadView('pdf.pkl_logbook', [
            ...$this->schoolMeta(),
            'application' => $application,
            'journals' => $application->journals,
            'attendanceSummary' => $attendanceSummary,
            'journalSummary' => $journalSummary,
            'issuedDate' => Carbon::now()->locale('id')->translatedFormat('d F Y'),
        ])->setPaper('a4', 'portrait');

        $studentSlug = str($application->student?->nis ?? (string) $application->id)->slug()->toString();

        return $pdf->download("Logbook-PKL-{$studentSlug}.pdf");
    }

    /**
     * Export Rekap Penempatan & Pengajuan PKL (PDF).
     */
    public function exportPdf(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user?->hasAnyRole(['admin', 'headmaster', 'teacher']), 403);

        $isTeacher = $user->hasRole('teacher');
        $teacherId = $isTeacher ? Teacher::where('user_id', $user->id)->value('id') : null;

        $activeYear = AcademicYear::where('is_active', true)->first();
        $search = $request->string('search')->trim()->toString();
        $status = $request->string('status')->trim()->toString();
        $majorId = $request->integer('major_id');
        $industryId = $request->integer('industry_id');

        $applications = PklApplication::query()
            ->with([
                'student.user',
                'student.major',
                'student.classroom',
                'industry',
                'periodStage',
                'supervisor.teacher.user',
            ])
            ->when($isTeacher, function ($q) use ($teacherId): void {
                if ($teacherId === null) {
                    $q->whereRaw('1 = 0');

                    return;
                }

                $q->whereHas('supervisor', fn ($supervisor) => $supervisor->where('teacher_id', $teacherId));
            })
            ->when($activeYear, fn ($q) => $q->where('academic_year_id', $activeYear->id))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->when($industryId > 0, fn ($q) => $q->where('industry_id', $industryId))
            ->when($majorId > 0, fn ($q) => $q->whereHas('student', fn ($s) => $s->where('major_id', $majorId)))
            ->when($search !== '', function ($q) use ($search): void {
                $q->where(function ($sub) use ($search): void {
                    $sub->whereHas('student', function ($s) use ($search): void {
                        $s->where('nis', 'like', "%{$search}%")
                            ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%"));
                    })->orWhereHas('industry', fn ($ind) => $ind->where('name', 'like', "%{$search}%"));
                });
            })
            ->latest('id')
            ->get();

        $pdf = Pdf::loadView('pdf.pkl_applications_report', [
            ...$this->schoolMeta(),
            'applications' => $applications,
            'activeYear' => $activeYear,
        ])->setPaper('a4', 'landscape');

        return $pdf->download('Rekap-Penempatan-PKL-'.now()->format('Ymd').'.pdf');
    }

    /**
     * @return array<string, string|null>
     */
    private function schoolMeta(): array
    {
        $logoPath = public_path('images/logo-ar-risalah.png');
        $logoDataUri = null;
        if (is_file($logoPath)) {
            $raw = file_get_contents($logoPath);
            if ($raw !== false) {
                $logoDataUri = 'data:image/png;base64,'.base64_encode($raw);
            }
        }

        return [
            'foundationName' => Setting::getValue('foundation_name', 'Yayasan Ar-Risalah Jakarta'),
            'schoolName' => Setting::getValue('school_name', 'SMK Islam Terpadu Ar-Risalah Cariu'),
            'schoolAddress' => Setting::getValue('school_address', 'Jl. Transyogi KM. 5 Cariu, Kab. Bogor, Jawa Barat'),
            'schoolPhone' => Setting::getValue('school_phone', ''),
            'schoolEmail' => Setting::getValue('school_email', ''),
            'schoolNpsn' => Setting::getValue('school_npsn', ''),
            'headmasterName' => Setting::getValue('headmaster_name', 'Drs. H. Mulyadi, M.Pd.'),
            'headmasterNip' => Setting::getValue('headmaster_nip', '19700512 199803 1 004'),
            'schoolCity' => Setting::getValue('cert_city', 'Cariu'),
            'logoDataUri' => $logoDataUri,
        ];
    }

    private function romanMonth(int $month): string
    {
        return match ($month) {
            1 => 'I',
            2 => 'II',
            3 => 'III',
            4 => 'IV',
            5 => 'V',
            6 => 'VI',
            7 => 'VII',
            8 => 'VIII',
            9 => 'IX',
            10 => 'X',
            11 => 'XI',
            12 => 'XII',
            default => 'I',
        };
    }
}
