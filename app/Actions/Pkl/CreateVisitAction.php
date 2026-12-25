<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Models\PklApplication;
use App\Models\Teacher;
use App\Models\Visit;

class CreateVisitAction
{
    /**
     * @param  array{visit_date: string, notes: string}  $data
     */
    public function execute(PklApplication $application, Teacher $teacher, array $data): Visit
    {
        return $application->visits()->create([
            'teacher_id' => $teacher->id,
            'visit_date' => $data['visit_date'],
            'notes' => trim($data['notes']),
        ]);
    }
}
