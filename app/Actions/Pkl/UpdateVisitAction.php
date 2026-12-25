<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Models\Visit;

class UpdateVisitAction
{
    /**
     * @param  array{visit_date: string, notes: string}  $data
     */
    public function execute(Visit $visit, array $data): Visit
    {
        $visit->update([
            'visit_date' => $data['visit_date'],
            'notes' => trim($data['notes']),
        ]);

        return $visit->fresh();
    }
}
