<?php

declare(strict_types=1);

namespace App\Exports;

use App\Enums\AttendanceStatus;
use App\Enums\JournalStatus;
use App\Enums\PklApplicationStatus;
use App\Models\AcademicYear;
use App\Models\PklApplication;
use Illuminate\Database\Eloquent\Builder;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class PklMonitoringExport implements FromQuery, ShouldAutoSize, WithHeadings, WithMapping
{
    public function __construct(
        protected ?string $search = null,
        protected ?string $majorId = null,
        protected ?string $classroomId = null,
        protected ?string $industryId = null,
    ) {}

    public function query(): Builder
    {
        $activeYear = AcademicYear::where('is_active', true)->first();

        return PklApplication::query()
            ->where('status', PklApplicationStatus::Approved)
            ->with(['student.user', 'student.classroom', 'student.major', 'industry'])
            ->withCount([
                'attendances',
                'attendances as present_count' => fn ($q) => $q->where('status', AttendanceStatus::Present),
                'attendances as permission_count' => fn ($q) => $q->where('status', AttendanceStatus::Permission),
                'attendances as sick_count' => fn ($q) => $q->where('status', AttendanceStatus::Sick),
                'attendances as absent_count' => fn ($q) => $q->where('status', AttendanceStatus::Absent),
                'journals',
                'journals as validated_journals_count' => fn ($q) => $q->where('status', JournalStatus::Validated),
                'journals as pending_journals_count' => fn ($q) => $q->where('status', JournalStatus::Pending),
            ])
            ->when($activeYear, fn ($q) => $q->where('academic_year_id', $activeYear->id))
            ->when($this->majorId, fn ($q) => $q->whereHas('student', fn ($s) => $s->where('major_id', $this->majorId)))
            ->when($this->classroomId, fn ($q) => $q->whereHas('student', fn ($s) => $s->where('classroom_id', $this->classroomId)))
            ->when($this->industryId, fn ($q) => $q->where('industry_id', $this->industryId))
            ->when($this->search, function ($q): void {
                $q->where(function ($sub): void {
                    $sub->whereHas('student.user', fn ($u) => $u->where('name', 'like', "%{$this->search}%"))
                        ->orWhereHas('student', fn ($s) => $s->where('nis', 'like', "%{$this->search}%"))
                        ->orWhereHas('industry', fn ($i) => $i->where('name', 'like', "%{$this->search}%"));
                });
            })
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
            'Total Presensi',
            'Hadir',
            'Izin',
            'Sakit',
            'Alpa',
            'Total Jurnal',
            'Jurnal Tervalidasi',
            'Jurnal Pending',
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
            $row->attendances_count ?? 0,
            $row->present_count ?? 0,
            $row->permission_count ?? 0,
            $row->sick_count ?? 0,
            $row->absent_count ?? 0,
            $row->journals_count ?? 0,
            $row->validated_journals_count ?? 0,
            $row->pending_journals_count ?? 0,
        ];
    }
}
