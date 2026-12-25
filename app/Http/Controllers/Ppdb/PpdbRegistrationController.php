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
     * IN-01 / IN-02: Accepted applicant performs self-service daftar ulang.
     */
    public function store(Request $request, RegisterStudentFromApplicantAction $action): RedirectResponse
    {
        $applicant = PpdbApplicant::where('user_id', $request->user()->id)->firstOrFail();

        Gate::authorize('registerStudent', $applicant);

        $student = $action->execute($applicant);

        return redirect()
            ->route('dashboard')
            ->with('success', "Daftar ulang berhasil. Anda kini terdaftar sebagai siswa aktif dengan NIS: {$student->nis}.");
    }
}
