<?php

declare(strict_types=1);

namespace App\Actions\Master;

use App\Models\Major;
use App\Models\PpdbApplicant;
use Illuminate\Validation\ValidationException;

class DeleteMajorAction
{
    public function execute(Major $major): bool
    {
        $usedByApplicants = PpdbApplicant::query()
            ->where('major_choice_1_id', $major->id)
            ->orWhere('major_choice_2_id', $major->id)
            ->exists();

        if ($major->classrooms()->exists()
            || $major->students()->exists()
            || $major->stageQuotas()->exists()
            || $usedByApplicants) {
            throw ValidationException::withMessages([
                'major' => "Jurusan {$major->code} tidak dapat dihapus karena masih digunakan oleh kelas, siswa, kuota PKL, atau pendaftar PPDB.",
            ]);
        }

        return (bool) $major->delete();
    }
}
