<?php

declare(strict_types=1);

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;

class TeachersTemplateExport implements FromArray, WithHeadings
{
    /** @return array<int, string> */
    public function headings(): array
    {
        return [
            'nama',
            'email',
            'nip',
            'no_hp',
            'alamat',
            'password',
        ];
    }

    /** @return array<int, array<int, string>> */
    public function array(): array
    {
        return [
            [
                'Siti Rahmawati, S.Pd.',
                'siti.rahmawati@guru.sch.id',
                '198504122010012005',
                '081298765432',
                'Jl. Transyogi KM. 6 Cariu',
                'password123',
            ],
        ];
    }
}
