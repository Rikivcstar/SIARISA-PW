<?php

declare(strict_types=1);

namespace App\Http\Controllers\Pkl;

use App\Actions\Pkl\RecordAttendanceAction;
use App\Enums\AttendanceStatus;
use App\Enums\PklApplicationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Pkl\StoreAttendanceRequest;
use App\Http\Requests\Pkl\UpdateAttendanceRequest;
use App\Models\AcademicYear;
use App\Models\Attendance;
use App\Models\PklApplication;
use App\Models\Setting;
use App\Models\User;
use App\Notifications\SiarisaDatabaseNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    public function index(Request $request): Response|RedirectResponse
    {
        Gate::authorize('viewAny', Attendance::class);

        /** @var User $user */
        $user = $request->user();

        // Jika bukan siswa (misal Guru/Admin), alihkan ke monitoring
        if (! $user->hasRole('student')) {
            return redirect()->route('pkl.monitoring.index');
        }

        $student = $user->student;
        $activeYear = AcademicYear::where('is_active', true)->first();

        $application = null;
        if ($student && $activeYear) {
            $application = PklApplication::where('student_id', $student->id)
                ->where('academic_year_id', $activeYear->id)
                ->where('status', PklApplicationStatus::Approved)
                ->with(['industry', 'supervisor.teacher.user', 'supervisor.industrySupervisor.user'])
                ->first();
        }

        $today = Carbon::now()->toDateString();
        $todayAttendance = null;
        $attendances = null;
        $stats = [
            'total' => 0,
            'present' => 0,
            'permission' => 0,
            'sick' => 0,
            'absent' => 0,
            'attendance_rate' => 0,
        ];

        if ($application) {
            $todayAttendance = Attendance::where('pkl_application_id', $application->id)
                ->where('date', $today)
                ->first();

            $attendances = Attendance::where('pkl_application_id', $application->id)
                ->orderByDesc('date')
                ->paginate(15)
                ->withQueryString();

            // Statistik kehadiran akumulatif
            $attendanceCounts = Attendance::query()
                ->where('pkl_application_id', $application->id)
                ->selectRaw('status, COUNT(*) as aggregate')
                ->groupBy('status')
                ->pluck('aggregate', 'status');
            $totalCount = (int) $attendanceCounts->sum();
            $presentCount = (int) ($attendanceCounts[AttendanceStatus::Present->value] ?? 0);
            $permissionCount = (int) ($attendanceCounts[AttendanceStatus::Permission->value] ?? 0);
            $sickCount = (int) ($attendanceCounts[AttendanceStatus::Sick->value] ?? 0);
            $absentCount = (int) ($attendanceCounts[AttendanceStatus::Absent->value] ?? 0);

            $stats = [
                'total' => $totalCount,
                'present' => $presentCount,
                'permission' => $permissionCount,
                'sick' => $sickCount,
                'absent' => $absentCount,
                'attendance_rate' => $totalCount > 0 ? round(($presentCount / $totalCount) * 100, 1) : 0,
            ];
        }

        return Inertia::render('pkl/attendance/index', [
            'activeYear' => $activeYear,
            'application' => $application,
            'todayAttendance' => $todayAttendance,
            'todayDate' => $today,
            'checkOutStartTime' => Setting::getValue('pkl_check_out_time', '16:00'),
            'attendances' => $attendances,
            'stats' => $stats,
        ]);
    }

    public function store(StoreAttendanceRequest $request, RecordAttendanceAction $action): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $student = $user->student;
        $activeYear = AcademicYear::where('is_active', true)->first();

        if (! $student || ! $activeYear) {
            return back()->with('error', 'Data siswa atau tahun ajaran aktif tidak ditemukan.');
        }

        $application = PklApplication::where('student_id', $student->id)
            ->where('academic_year_id', $activeYear->id)
            ->where('status', PklApplicationStatus::Approved)
            ->first();

        if (! $application) {
            return back()->with('error', 'Anda belum memiliki tempat PKL yang disetujui untuk mengisi absensi.');
        }

        $payload = array_merge($request->validated(), [
            'photo'      => $request->file('photo'),
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        $attendance = $action->execute($application->id, $payload);

        $this->notifySupervisors($application, $user->name, $attendance->date?->format('d/m/Y') ?? '-');

        return back()->with('success', 'Presensi hari ini berhasil dicatat.');
    }

    public function update(UpdateAttendanceRequest $request, Attendance $attendance, RecordAttendanceAction $action): RedirectResponse
    {
        $payload = array_merge($request->validated(), [
            'date'       => $attendance->date->toDateString(),
            'photo'      => $request->file('photo'),
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        $updated = $action->execute($attendance->pkl_application_id, $payload);
        $updated->loadMissing('pklApplication');

        if ($updated->pklApplication) {
            $this->notifySupervisors(
                $updated->pklApplication,
                $request->user()?->name ?? 'Siswa',
                $updated->date?->format('d/m/Y') ?? '-'
            );
        }

        return back()->with('success', 'Data presensi berhasil diperbarui.');
    }

    private function notifySupervisors(PklApplication $application, string $studentName, string $date): void
    {
        $application->loadMissing('supervisor.teacher.user', 'supervisor.industrySupervisor.user');

        $recipients = collect([
            $application->supervisor?->teacher?->user,
            $application->supervisor?->industrySupervisor?->user,
        ])->filter()->unique('id')->values();

        if ($recipients->isEmpty()) {
            $recipients = User::role('admin')->get();
        }

        if ($recipients->isNotEmpty()) {
            Notification::send($recipients, new SiarisaDatabaseNotification(
                title: 'Presensi PKL Siswa',
                message: "{$studentName} mencatat presensi PKL tanggal {$date}.",
                url: '/pkl/supervisor/attendances',
                category: 'pkl',
                tone: 'info',
            ));
        }
    }

    public function photo(Request $request, Attendance $attendance, string $type)
    {
        /** @var User $user */
        $user = $request->user();
        $attendance->loadMissing('pklApplication.student', 'pklApplication.supervisor.teacher', 'pklApplication.supervisor.industrySupervisor');
        $app = $attendance->pklApplication;

        $isOwner = $app->student?->user_id === $user->id;
        $isSupervisor = $app->supervisor?->teacher?->user_id === $user->id
            || $app->supervisor?->industrySupervisor?->user_id === $user->id;

        if (! $isOwner && ! $isSupervisor && ! $user->hasAnyRole(['admin', 'headmaster'])) {
            abort(403);
        }

        $path = $type === 'check_out' ? $attendance->check_out_photo : $attendance->check_in_photo;

        if (! $path || ! Storage::disk('local')->exists($path)) {
            abort(404);
        }

        return Storage::disk('local')->response($path);
    }
}
