<?php

declare(strict_types=1);

namespace App\Actions\Master;

use App\Models\Major;

class UpdateMajorAction
{
    /**
     * @param  array{name: string, code: string}  $data
     */
    public function execute(Major $major, array $data): Major
    {
        $major->update([
            'name' => trim($data['name']),
            'code' => strtoupper(trim($data['code'])),
        ]);

        return $major->fresh();
    }
}
