<?php

declare(strict_types=1);

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;

class StudentsTemplateExport implements FromArray, WithHeadings
{
    /** @return array<int, string> */
    public function headings(): array
    {
        return [
            'nama',
            'email',
            'nis',
            'nisn',
            'kode_jurusan',
            'nama_kelas',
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
                'Budi Santoso',
                'budi.santoso@siswa.sch.id',
                '20260101',
                '0098765432',
                'DKV',
                'XI DKV 1',
                '081234567890',
                'Jl. Raya Cariu No. 12',
                'password123',
            ],
        ];
    }
}
