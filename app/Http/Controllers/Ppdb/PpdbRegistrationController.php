<?php

declare(strict_types=1);

namespace App\Http\Controllers\Ppdb;

use App\Actions\Ppdb\RegisterStudentFromApplicantAction;
use App\Http\Controllers\Controller;
use App\Models\PpdbApplicant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class PpdbRegistrationController extends Controller
{
    /**
     * IN-01 / IN-02: Convert accepted applicant to student (daftar ulang).
     */
    public function store(Request $request, PpdbApplicant $applicant, RegisterStudentFromApplicantAction $action): RedirectResponse
    {
        Gate::authorize('registerStudent', $applicant);

        $validated = $request->validate([
            'classroom_id' => ['nullable', 'integer', 'exists:classrooms,id'],
            'nis' => ['nullable', 'string', 'max:30', 'unique:students,nis'],
        ], [
            'nis.unique' => 'NIS sudah digunakan oleh siswa lain.',
        ]);

        $student = $action->execute($applicant, $validated);

        return redirect()
            ->route('ppdb.admin.index')
            ->with('success', "Calon siswa {$applicant->full_name} berhasil didaftarkan ulang sebagai siswa (NIS: {$student->nis}).");
    }
}
