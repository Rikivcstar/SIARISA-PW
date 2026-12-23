<?php

declare(strict_types=1);

namespace App\Imports;

use App\Actions\Master\CreateStudentAction;
use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\Major;
use App\Models\Student;
use App\Models\User;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\SkipsEmptyRows;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class StudentsImport implements SkipsEmptyRows, ToCollection, WithHeadingRow
{
    public int $importedCount = 0;

    /** @var array<int, string> */
    public array $skippedRows = [];

    public function __construct(
        private readonly CreateStudentAction $createStudentAction,
    ) {}

    public function collection(Collection $rows): void
    {
        $majorsByCode = Major::all()->keyBy(fn (Major $m) => strtoupper(trim($m->code)));
        $activeYear = AcademicYear::where('is_active', true)->first();
        $classroomsByName = Classroom::query()
            ->when($activeYear, fn ($q) => $q->where('academic_year_id', $activeYear->id))
            ->get()
            ->keyBy(fn (Classroom $c) => strtoupper(trim($c->name)));

        foreach ($rows as $index => $row) {
            $rowNumber = $index + 2;
            $name = trim((string) ($row['nama'] ?? ''));
            $email = strtolower(trim((string) ($row['email'] ?? '')));
            $nis = trim((string) ($row['nis'] ?? ''));
            $nisn = trim((string) ($row['nisn'] ?? ''));
            $majorCode = strtoupper(trim((string) ($row['kode_jurusan'] ?? '')));
            $classroomName = strtoupper(trim((string) ($row['nama_kelas'] ?? '')));
            $phone = trim((string) ($row['no_hp'] ?? ''));
            $address = trim((string) ($row['alamat'] ?? ''));
            $password = trim((string) ($row['password'] ?? ''));

            if ($name === '' || $email === '' || $nis === '' || $majorCode === '') {
                $this->skippedRows[] = "Baris {$rowNumber}: nama, email, nis, dan kode_jurusan wajib diisi.";
                continue;
            }

            if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $this->skippedRows[] = "Baris {$rowNumber}: format email '{$email}' tidak valid.";
                continue;
            }

            $major = $majorsByCode->get($majorCode);
            if (! $major) {
                $this->skippedRows[] = "Baris {$rowNumber}: kode jurusan '{$majorCode}' tidak ditemukan.";
                continue;
            }

            if (User::where('email', $email)->exists()) {
                $this->skippedRows[] = "Baris {$rowNumber}: email '{$email}' sudah terdaftar.";
                continue;
            }

            if (Student::where('nis', $nis)->exists()) {
                $this->skippedRows[] = "Baris {$rowNumber}: NIS '{$nis}' sudah terdaftar.";
                continue;
            }

            $classroomId = null;
            if ($classroomName !== '') {
                $classroom = $classroomsByName->get($classroomName);
                if ($classroom && (int) $classroom->major_id === (int) $major->id) {
                    $classroomId = $classroom->id;
                }
            }

            $this->createStudentAction->execute([
                'name' => $name,
                'email' => $email,
                'nis' => $nis,
                'nisn' => $nisn !== '' ? $nisn : null,
                'major_id' => $major->id,
                'classroom_id' => $classroomId,
                'phone' => $phone !== '' ? $phone : null,
                'address' => $address !== '' ? $address : null,
                'password' => $password !== '' ? $password : 'password',
                'status' => 'active',
            ]);

            $this->importedCount++;
        }
    }
}
