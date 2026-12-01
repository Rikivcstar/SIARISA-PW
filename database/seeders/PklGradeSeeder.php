<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Actions\Pkl\SubmitIndustryGradeAction;
use App\Actions\Pkl\SubmitTeacherGradeAction;
use App\Enums\PklApplicationStatus;
use App\Models\PklApplication;
use Illuminate\Database\Seeder;

class PklGradeSeeder extends Seeder
{
    public function run(): void
    {
        $approvedApps = PklApplication::where('status', PklApplicationStatus::Approved)->get();

        if ($approvedApps->isEmpty()) {
            return;
        }

        $industryAction = new SubmitIndustryGradeAction();
        $teacherAction = new SubmitTeacherGradeAction();

        // Application 1: Fully graded with Predicate A
        if (isset($approvedApps[0])) {
            $industryAction->execute(
                $approvedApps[0],
                92.0,
                'Siswa menunjukkan kinerja sangat memuaskan, cepat beradaptasi dengan tim kerja.',
            );
            $teacherAction->execute(
                $approvedApps[0],
                88.5,
                'Laporan PKL disusun sangat sistematis dan bimbingan berjalan lancar.',
            );
        }

        // Application 2: Fully graded with Predicate B
        if (isset($approvedApps[1])) {
            $industryAction->execute(
                $approvedApps[1],
                82.0,
                'Disiplin kerja baik, penguasaan alat kerja cukup terampil.',
            );
            $teacherAction->execute(
                $approvedApps[1],
                78.0,
                'Laporan baik, keaktifan bimbingan cukup baik.',
            );
        }

        // Application 3: Only Industry grade (partial)
        if (isset($approvedApps[2])) {
            $industryAction->execute(
                $approvedApps[2],
                85.0,
                'Keterampilan teknis baik, perlu ditingkatkan komunikasi tim.',
            );
        }
    }
}
