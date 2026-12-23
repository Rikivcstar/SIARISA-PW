<?php

declare(strict_types=1);

namespace App\Imports;

use App\Actions\Master\CreateTeacherAction;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\SkipsEmptyRows;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class TeachersImport implements SkipsEmptyRows, ToCollection, WithHeadingRow
{
    public int $importedCount = 0;

    /** @var array<int, string> */
    public array $skippedRows = [];

    public function __construct(
        private readonly CreateTeacherAction $createTeacherAction,
    ) {}

    public function collection(Collection $rows): void
    {
        foreach ($rows as $index => $row) {
            $rowNumber = $index + 2;
            $name = trim((string) ($row['nama'] ?? ''));
            $email = strtolower(trim((string) ($row['email'] ?? '')));
            $nip = trim((string) ($row['nip'] ?? ''));
            $phone = trim((string) ($row['no_hp'] ?? ''));
            $address = trim((string) ($row['alamat'] ?? ''));
            $password = trim((string) ($row['password'] ?? ''));

            if ($name === '' || $email === '') {
                $this->skippedRows[] = "Baris {$rowNumber}: nama dan email wajib diisi.";
                continue;
            }

            if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $this->skippedRows[] = "Baris {$rowNumber}: format email '{$email}' tidak valid.";
                continue;
            }

            if (User::where('email', $email)->exists()) {
                $this->skippedRows[] = "Baris {$rowNumber}: email '{$email}' sudah terdaftar.";
                continue;
            }

            if ($nip !== '' && Teacher::where('nip', $nip)->exists()) {
                $this->skippedRows[] = "Baris {$rowNumber}: NIP '{$nip}' sudah terdaftar.";
                continue;
            }

            $this->createTeacherAction->execute([
                'name' => $name,
                'email' => $email,
                'nip' => $nip !== '' ? $nip : null,
                'phone' => $phone !== '' ? $phone : null,
                'address' => $address !== '' ? $address : null,
                'password' => $password !== '' ? $password : 'password',
            ]);

            $this->importedCount++;
        }
    }
}
