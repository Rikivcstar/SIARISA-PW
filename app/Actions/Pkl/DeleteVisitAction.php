<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Models\Visit;

class DeleteVisitAction
{
    public function execute(Visit $visit): bool
    {
        return (bool) $visit->delete();
    }
}
