<?php

declare(strict_types=1);

namespace App\Http\Controllers\Pkl;

use App\Enums\PklApplicationStatus;
use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use App\Models\Attendance;
use App\Models\IndustrySupervisor;
use App\Models\Teacher;
use App\Notifications\SiarisaDatabaseNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SupervisorAttendanceController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user->hasAnyRole(['admin', 'headmaster', 'teacher', 'industry_supervisor']), 403);

        $activeYear = AcademicYear::where('is_active', true)->first();
        $statusFilter = $request->string('validation_status')->trim()->toString();
        $search = $request->string('search')->trim()->toString();
        $isIndustry = $user->hasRole('industry_supervisor');

        $query = Attendance::query()
            ->with([
                'pklApplication.student.user',
                'pklApplication.student.classroom',
                'pklApplication.student.major',
                'pklApplication.industry',
                'validator',
            ])
            ->whereHas('pklApplication', function ($q) use ($activeYear, $user, $isIndustry): void {
                $q->where('status', PklApplicationStatus::Approved);
                if ($activeYear) {
                    $q->where('academic_year_id', $activeYear->id);
                }

                if ($user->hasRole('teacher')) {
                    $teacher = Teacher::where('user_id', $user->id)->first();
                    if ($teacher) {
                        $q->whereHas('supervisor', fn ($s) => $s->where('teacher_id', $teacher->id));
                    } else {
                        $q->whereRaw('1 = 0');
                    }
                } elseif ($isIndustry) {
                    $indSup = IndustrySupervisor::where('user_id', $user->id)->first();
                    if ($indSup) {
                        $q->where(function ($sub) use ($indSup): void {
                            $sub->where('industry_id', $indSup->industry_id)
                                ->orWhereHas('supervisor', fn ($s) => $s->where('industry_supervisor_id', $indSup->id));
                        });
                    } else {
                        $q->whereRaw('1 = 0');
                    }
                }
            })
            ->when($statusFilter !== '', fn ($q) => $q->where('validation_status', $statusFilter))
            ->when($search !== '', function ($q) use ($search): void {
                $q->whereHas('pklApplication.student.user', fn ($u) => $u->where('name', 'like', "%{$search}%"));
            });

        $attendances = $query->orderByDesc('date')->orderByDesc('id')->paginate(20)->withQueryString();

        return Inertia::render('pkl/supervisor/attendances', [
            'attendances' => $attendances,
            'activeYear'  => $activeYear,
            'mode'        => $isIndustry ? 'industry' : 'teacher',
            'filters'     => [
                'validation_status' => $statusFilter,
                'search'            => $search,
            ],
        ]);
    }

    public function validateAttendance(Request $request, Attendance $attendance): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user->hasAnyRole(['admin', 'teacher', 'industry_supervisor']), 403);

        $validated = $request->validate([
            'validation_status' => ['required', 'in:approved,rejected'],
            'validation_notes'  => ['nullable', 'string', 'max:500'],
        ]);

        $attendance->update([
            'validation_status' => $validated['validation_status'],
            'validation_notes'  => $validated['validation_notes'] ?? null,
            'validated_by'      => $user->id,
            'validated_at'      => now(),
        ]);

        $attendance->loadMissing('pklApplication.student.user');
        $isApproved = $validated['validation_status'] === 'approved';
        $attendance->pklApplication?->student?->user?->notify(new SiarisaDatabaseNotification(
            title: $isApproved ? 'Presensi Disetujui' : 'Presensi Ditolak',
            message: 'Presensi tanggal '.$attendance->date->translatedFormat('d F Y').($isApproved ? ' telah disetujui pembimbing.' : ' ditolak pembimbing.'),
            url: '/pkl/attendance',
            category: 'pkl',
            tone: $isApproved ? 'success' : 'danger',
        ));

        return back()->with('success', 'Status validasi presensi berhasil diperbarui.');
    }
}
