<?php

declare(strict_types=1);

namespace App\Http\Controllers\Pkl;

use App\Actions\Pkl\CreateVisitAction;
use App\Actions\Pkl\DeleteVisitAction;
use App\Actions\Pkl\UpdateVisitAction;
use App\Enums\PklApplicationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Pkl\StoreVisitRequest;
use App\Http\Requests\Pkl\UpdateVisitRequest;
use App\Models\AcademicYear;
use App\Models\PklApplication;
use App\Models\Teacher;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class VisitController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Visit::class);

        /** @var User $user */
        $user = $request->user();
        $activeYear = AcademicYear::where('is_active', true)->first();
        $canManage = $user->hasRole('teacher');

        $query = PklApplication::query()
            ->where('status', PklApplicationStatus::Approved)
            ->with([
                'student.user',
                'student.classroom',
                'student.major',
                'industry',
                'supervisor.teacher.user',
                'visits' => fn ($q) => $q->with('teacher.user')->orderByDesc('visit_date')->orderByDesc('id'),
            ]);

        if ($activeYear) {
            $query->where('academic_year_id', $activeYear->id);
        }

        if ($user->hasRole('teacher')) {
            $teacher = Teacher::where('user_id', $user->id)->first();
            if ($teacher) {
                $query->whereHas('supervisor', fn ($q) => $q->where('teacher_id', $teacher->id));
            } else {
                $query->whereRaw('1 = 0');
            }
        }

        $applications = $query->latest('id')->paginate(10)->withQueryString();

        return Inertia::render('pkl/supervisor/visits', [
            'applications' => $applications,
            'activeYear' => $activeYear,
            'canManage' => $canManage,
        ]);
    }

    public function store(StoreVisitRequest $request, CreateVisitAction $action): RedirectResponse
    {
        $validated = $request->validated();
        /** @var PklApplication $application */
        $application = PklApplication::findOrFail($validated['pkl_application_id']);
        /** @var Teacher $teacher */
        $teacher = Teacher::where('user_id', $request->user()->id)->firstOrFail();

        $action->execute($application, $teacher, [
            'visit_date' => $validated['visit_date'],
            'notes' => $validated['notes'],
        ]);

        return back()->with('success', 'Catatan kunjungan monitoring berhasil disimpan.');
    }

    public function update(UpdateVisitRequest $request, Visit $visit, UpdateVisitAction $action): RedirectResponse
    {
        $validated = $request->validated();

        $action->execute($visit, [
            'visit_date' => $validated['visit_date'],
            'notes' => $validated['notes'],
        ]);

        return back()->with('success', 'Catatan kunjungan monitoring berhasil diperbarui.');
    }

    public function destroy(Visit $visit, DeleteVisitAction $action): RedirectResponse
    {
        Gate::authorize('delete', $visit);

        $action->execute($visit);

        return back()->with('success', 'Catatan kunjungan monitoring berhasil dihapus.');
    }
}
