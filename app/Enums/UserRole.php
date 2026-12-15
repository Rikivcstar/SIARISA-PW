<?php

declare(strict_types=1);

namespace App\Enums;

enum UserRole: string
{
    case Admin = 'admin';
    case Headmaster = 'headmaster';
    case Teacher = 'teacher';
    case Student = 'student';
    case IndustrySupervisor = 'industry_supervisor';
    case Applicant = 'applicant';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Administrator',
            self::Headmaster => 'Kepala Sekolah / Pejabat Persetujuan',
            self::Teacher => 'Guru Pembimbing',
            self::Student => 'Siswa',
            self::IndustrySupervisor => 'Pembimbing Mitra DUDI',
            self::Applicant => 'Pendaftar PPDB',
        };
    }

    /** @return list<string> */
    public static function values(): array
    {
        return array_map(static fn (self $role): string => $role->value, self::cases());
    }
}
