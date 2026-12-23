<?php

declare(strict_types=1);

namespace App\Http\Controllers\Master;

use App\Actions\Master\CreateTeacherAction;
use App\Actions\Master\DeleteTeacherAction;
use App\Actions\Master\UpdateTeacherAction;
use App\Exports\TeachersTemplateExport;
use App\Http\Controllers\Controller;
use App\Http\Requests\Master\StoreTeacherRequest;
use App\Http\Requests\Master\UpdateTeacherRequest;
use App\Imports\TeachersImport;
use App\Models\Teacher;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;

class TeacherController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Teacher::class);

        $search = $request->string('search')->trim()->toString();

        $teachers = Teacher::query()
            ->with(['user'])
            ->withCount('supervisorAssignments')
            ->when($search !== '', function ($query) use ($search): void {
                $query->whereHas('user', function ($q) use ($search): void {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                })->orWhere('nip', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('master/teachers/index', [
            'teachers' => $teachers,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function store(
        StoreTeacherRequest $request,
        CreateTeacherAction $action
    ): RedirectResponse {
        $action->execute($request->validated());

        return redirect()->route('master.teachers.index')
            ->with('success', 'Data guru pembimbing berhasil ditambahkan.');
    }

    public function update(
        UpdateTeacherRequest $request,
        Teacher $teacher,
        UpdateTeacherAction $action
    ): RedirectResponse {
        $action->execute($teacher, $request->validated());

        return redirect()->route('master.teachers.index')
            ->with('success', 'Data guru pembimbing berhasil diperbarui.');
    }

    public function destroy(
        Teacher $teacher,
        DeleteTeacherAction $action
    ): RedirectResponse {
        Gate::authorize('delete', $teacher);

        $action->execute($teacher);

        return redirect()->route('master.teachers.index')
            ->with('success', 'Data guru dan akun pengguna berhasil dihapus.');
    }

    public function importTemplate(Request $request)
    {
        Gate::authorize('create', Teacher::class);

        return Excel::download(new TeachersTemplateExport, 'Template-Import-Guru.xlsx');
    }

    public function import(Request $request, CreateTeacherAction $action): RedirectResponse
    {
        Gate::authorize('create', Teacher::class);

        $request->validate([
            'file' => ['required', 'file', 'mimes:xlsx,xls,csv', 'max:5120'],
        ], [
            'file.required' => 'File Excel/CSV wajib dipilih.',
            'file.mimes' => 'Format file harus .xlsx, .xls, atau .csv.',
            'file.max' => 'Ukuran file maksimal 5 MB.',
        ]);

        $import = new TeachersImport($action);
        Excel::import($import, $request->file('file'));

        $skippedCount = count($import->skippedRows);
        if ($import->importedCount === 0 && $skippedCount > 0) {
            return back()->with('error', 'Import gagal: '.$import->skippedRows[0]);
        }

        $message = "{$import->importedCount} data guru pembimbing berhasil diimport.";
        if ($skippedCount > 0) {
            $message .= " ({$skippedCount} baris dilewati: {$import->skippedRows[0]})";
        }

        return redirect()->route('master.teachers.index')->with('success', $message);
    }
}
