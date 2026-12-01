<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Models\PklApplication;
use App\Models\PklGrade;
use Illuminate\Support\Carbon;

class SubmitIndustryGradeAction
{
    /**
     * Store or update industry evaluation score for a PKL application.
     */
    public function execute(PklApplication $application, float $grade, ?string $notes = null): PklGrade
    {
        /** @var PklGrade $pklGrade */
        $pklGrade = PklGrade::firstOrNew(['pkl_application_id' => $application->id]);

        $pklGrade->industry_grade = round($grade, 2);
        if ($notes !== null) {
            $pklGrade->industry_notes = $notes;
        }

        // Recalculate final grade if teacher grade is already entered
        $pklGrade->calculateFinalGrade();

        // If completed, ensure certificate number and issue date are set
        if ($pklGrade->isCompleted()) {
            $pklGrade->certificate_date ??= Carbon::today();
            $pklGrade->certificate_number ??= $pklGrade->generateCertificateNumber();
        }

        $pklGrade->save();

        return $pklGrade;
    }
}
