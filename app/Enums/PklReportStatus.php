<?php

declare(strict_types=1);

namespace App\Enums;

enum PklReportStatus: string
{
    case Pending = 'pending';
    case Approved = 'approved';
    case Rejected = 'rejected';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Menunggu Peninjauan',
            self::Approved => 'Disetujui',
            self::Rejected => 'Perlu Revisi',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::Pending => 'yellow',
            self::Approved => 'green',
            self::Rejected => 'red',
        };
    }
}
