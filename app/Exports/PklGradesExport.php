<?php

declare(strict_types=1);

namespace App\Exports;

use App\Enums\PklApplicationStatus;
use App\Models\AcademicYear;
use App\Models\PklApplication;
use Illuminate\Database\Eloquent\Builder;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class PklGradesExport implements FromQuery, ShouldAutoSize, WithHeadings, WithMapping
{
    public function __construct(
        protected ?string $search = null,
        protected ?string $majorId = null,
        protected ?string $classroomId = null,
        protected ?string $predicate = null,
        protected ?string $status = null,
    ) {}

    public function query(): Builder
    {
        $activeYear = AcademicYear::where('is_active', true)->first();

        return PklApplication::query()
            ->where('status', PklApplicationStatus::Approved)
            ->with([
                'student.user',
                'student.classroom',
                'student.major',
                'industry',
                'grade',
            ])
            ->when($activeYear, fn ($q) => $q->where('academic_year_id', $activeYear->id))
            ->when($this->search, function ($q): void {
                $q->where(function ($sub): void {
                    $sub->whereHas('student.user', fn ($u) => $u->where('name', 'like', "%{$this->search}%"))
                        ->orWhereHas('student', fn ($s) => $s->where('nis', 'like', "%{$this->search}%"))
                        ->orWhereHas('industry', fn ($i) => $i->where('name', 'like', "%{$this->search}%"));
                });
            })
            ->when($this->majorId, fn ($q) => $q->whereHas('student', fn ($s) => $s->where('major_id', $this->majorId)))
            ->when($this->classroomId, fn ($q) => $q->whereHas('student', fn ($s) => $s->where('classroom_id', $this->classroomId)))
            ->when($this->predicate, fn ($q) => $q->whereHas('grade', fn ($g) => $g->where('predicate', $this->predicate)))
            ->when($this->status === 'completed', fn ($q) => $q->whereHas('grade', fn ($g) => $g->whereNotNull('final_grade')))
            ->when($this->status === 'unrated', fn ($q) => $q->whereDoesntHave('grade'))
            ->latest('id');
    }

    public function headings(): array
    {
        return [
            'NIS',
            'Nama Siswa',
            'Jurusan',
            'Kelas',
            'DUDI / Industri Mitra',
            'Nilai Industri (60%)',
            'Nilai Guru (40%)',
            'Nilai Akhir',
            'Predikat',
            'No. Sertifikat',
        ];
    }

    /** @param PklApplication $row */
    public function map($row): array
    {
        return [
            $row->student?->nis ?? '-',
            $row->student?->user?->name ?? '-',
            $row->student?->major?->code ?? '-',
            $row->student?->classroom?->name ?? '-',
            $row->industry?->name ?? '-',
            $row->grade?->industry_grade ?? '-',
            $row->grade?->teacher_grade ?? '-',
            $row->grade?->final_grade ?? '-',
            $row->grade?->predicate ?? '-',
            $row->grade?->certificate_number ?? '-',
        ];
    }
}
