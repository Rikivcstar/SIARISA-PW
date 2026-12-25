<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Enums\PklReportStatus;
use App\Models\PklApplication;
use App\Models\PklReport;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class SubmitPklReportAction
{
    public function execute(PklApplication $application, UploadedFile $file): PklReport
    {
        return DB::transaction(function () use ($application, $file): PklReport {
            $report = PklReport::firstOrNew(['pkl_application_id' => $application->id]);
            $oldPath = $report->exists ? $report->file_path : null;

            $path = $file->store("pkl/reports/{$application->id}", 'local');

            $report->fill([
                'file_path' => $path,
                'original_name' => $file->getClientOriginalName(),
                'file_size' => $file->getSize(),
                'status' => PklReportStatus::Pending,
                'submitted_at' => now(),
                'reviewed_by' => null,
                'reviewed_at' => null,
                'review_notes' => null,
            ]);
            $report->save();

            if ($oldPath && $oldPath !== $path) {
                Storage::disk('local')->delete($oldPath);
            }

            return $report->fresh();
        });
    }
}
