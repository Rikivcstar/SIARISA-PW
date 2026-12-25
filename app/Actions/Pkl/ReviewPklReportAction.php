<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Enums\PklReportStatus;
use App\Models\PklReport;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class ReviewPklReportAction
{
    public function execute(PklReport $report, PklReportStatus|string $status, ?string $notes, User $reviewer): PklReport
    {
        if (is_string($status)) {
            $status = PklReportStatus::from($status);
        }

        if ($status === PklReportStatus::Rejected && trim($notes ?? '') === '') {
            throw ValidationException::withMessages([
                'review_notes' => 'Catatan revisi wajib diisi jika laporan akhir ditolak.',
            ]);
        }

        $report->update([
            'status' => $status,
            'review_notes' => filled($notes) ? trim((string) $notes) : null,
            'reviewed_by' => $reviewer->id,
            'reviewed_at' => now(),
        ]);

        return $report->fresh();
    }
}
