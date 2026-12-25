<?php

declare(strict_types=1);

namespace App\Actions\Master;

use App\Models\Major;

class CreateMajorAction
{
    /**
     * @param  array{name: string, code: string}  $data
     */
    public function execute(array $data): Major
    {
        return Major::create([
            'name' => trim($data['name']),
            'code' => strtoupper(trim($data['code'])),
        ]);
    }
}
