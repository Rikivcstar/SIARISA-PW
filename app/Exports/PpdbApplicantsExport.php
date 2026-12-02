<?php

declare(strict_types=1);

namespace App\Exports;

use App\Models\PpdbApplicant;
use Illuminate\Database\Eloquent\Builder;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class PpdbApplicantsExport implements FromQuery, ShouldAutoSize, WithHeadings, WithMapping
{
    public function __construct(
        protected ?string $search = null,
        protected ?string $status = null,
        protected ?string $waveId = null,
    ) {}

    public function query(): Builder
    {
        return PpdbApplicant::query()
            ->with(['user', 'wave', 'majorChoice1', 'majorChoice2', 'student'])
            ->when($this->waveId, fn ($q) => $q->where('ppdb_wave_id', $this->waveId))
            ->when($this->status, fn ($q) => $q->where('status', $this->status))
            ->when($this->search, function ($q): void {
                $q->where(function ($sub): void {
                    $sub->where('full_name', 'like', "%{$this->search}%")
                        ->orWhere('nisn', 'like', "%{$this->search}%");
                });
            })
            ->latest();
    }

    public function headings(): array
    {
        return [
            'Nama Lengkap',
            'NISN',
            'Email',
            'No. HP',
            'Asal Sekolah',
            'Gelombang',
            'Pilihan Jurusan 1',
            'Pilihan Jurusan 2',
            'Status Seleksi',
            'NIS Siswa (Jika Daftar Ulang)',
        ];
    }

    /** @param PpdbApplicant $row */
    public function map($row): array
    {
        return [
            $row->full_name,
            $row->nisn ?? '-',
            $row->user?->email ?? '-',
            $row->phone ?? '-',
            $row->origin_school ?? '-',
            $row->wave?->name ?? '-',
            $row->majorChoice1?->name ?? '-',
            $row->majorChoice2?->name ?? '-',
            $row->status->label(),
            $row->student?->nis ?? '-',
        ];
    }
}
