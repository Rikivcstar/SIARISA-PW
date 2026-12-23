<?php

declare(strict_types=1);

use App\Enums\AttendanceStatus;
use App\Enums\JournalStatus;
use App\Enums\PklApplicationStatus;
use App\Enums\PpdbApplicantStatus;
use App\Models\AcademicYear;
use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\Industry;
use App\Models\IndustrySupervisor;
use App\Models\Journal;
use App\Models\Major;
use App\Models\PklApplication;
use App\Models\PklGrade;
use App\Models\PklSupervisor;
use App\Models\PpdbApplicant;
use App\Models\PpdbWave;
use App\Models\Setting;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Database\Seeders\MajorSeeder;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

test('eloquent strict lazy loading prevention is enabled in non-production', function (): void {
    expect(Model::preventsLazyLoading())->toBeTrue();
});

test('setting values are cached and invalidated on update', function (): void {
    Cache::flush();
    Setting::setValue('school_name', 'SMK Test Cache');

    // Warm cache
    expect(Setting::getValue('school_name'))->toBe('SMK Test Cache');

    DB::flushQueryLog();
    DB::enableQueryLog();

    expect(Setting::getValue('school_name'))->toBe('SMK Test Cache');
    expect(Setting::getValue('school_short_name', 'Default'))->toBe('Default');
    expect(Setting::getValue('system_name', 'SIARISA'))->toBe('SIARISA');

    expect(DB::getQueryLog())->toHaveCount(0);
    DB::disableQueryLog();

    Setting::setValue('school_name', 'SMK Updated Cache');
    expect(Setting::getValue('school_name'))->toBe('SMK Updated Cache');
});

test('major admin, supervisor, and student pages execute without n+1 lazy loading violations', function (): void {
    $this->seed(RoleAndPermissionSeeder::class);
    $this->seed(MajorSeeder::class);

    $admin = User::factory()->create();
    $admin->assignRole('admin');

    $year = AcademicYear::create([
        'name' => '2026/2027',
        'start_date' => '2026-07-01',
        'end_date' => '2027-06-30',
        'is_active' => true,
    ]);
    $major = Major::first();
    $classroom = Classroom::create([
        'name' => 'XI DKV 1',
        'major_id' => $major->id,
        'academic_year_id' => $year->id,
    ]);
    $wave = PpdbWave::create([
        'name' => 'Gelombang 1',
        'open_at' => now()->subDay(),
        'close_at' => now()->addMonth(),
        'is_active' => true,
    ]);

    $teacherUser = User::factory()->create();
    $teacherUser->assignRole('teacher');
    $teacher = Teacher::create(['user_id' => $teacherUser->id, 'nip' => '19800101']);

    $ind = Industry::create([
        'name' => 'PT Uji Performa',
        'address' => 'Jl. Raya Cariu',
        'city' => 'Bogor',
        'is_active' => true,
    ]);
    $indUser = User::factory()->create();
    $indUser->assignRole('industry_supervisor');
    $indSup = IndustrySupervisor::create([
        'user_id' => $indUser->id,
        'industry_id' => $ind->id,
        'position' => 'Lead',
    ]);

    $firstStudentUser = null;

    for ($i = 1; $i <= 5; $i++) {
        $sUser = User::factory()->create();
        $sUser->assignRole('student');
        $firstStudentUser ??= $sUser;

        $student = Student::create([
            'user_id' => $sUser->id,
            'nis' => "202650{$i}",
            'major_id' => $major->id,
            'classroom_id' => $classroom->id,
            'status' => 'active',
        ]);

        $app = PklApplication::create([
            'student_id' => $student->id,
            'industry_id' => $ind->id,
            'academic_year_id' => $year->id,
            'status' => PklApplicationStatus::Approved,
            'start_date' => now()->subWeek()->toDateString(),
            'end_date' => now()->addMonth()->toDateString(),
        ]);

        PklSupervisor::create([
            'pkl_application_id' => $app->id,
            'teacher_id' => $teacher->id,
            'industry_supervisor_id' => $indSup->id,
        ]);

        Attendance::create([
            'pkl_application_id' => $app->id,
            'date' => now()->subDays($i)->toDateString(),
            'status' => AttendanceStatus::Present,
        ]);

        Journal::create([
            'pkl_application_id' => $app->id,
            'date' => now()->subDays($i)->toDateString(),
            'activity' => "Aktivitas harian ke-{$i} pada industri mitra.",
            'status' => JournalStatus::Pending,
        ]);

        PklGrade::create([
            'pkl_application_id' => $app->id,
            'industry_grade' => 88,
            'teacher_grade' => 90,
            'final_grade' => 88.8,
            'predicate' => 'A',
        ]);

        $appUser = User::factory()->create();
        $appUser->assignRole('applicant');
        PpdbApplicant::create([
            'user_id' => $appUser->id,
            'ppdb_wave_id' => $wave->id,
            'full_name' => "Calon {$i}",
            'major_choice_1_id' => $major->id,
            'status' => PpdbApplicantStatus::Verified,
        ]);
    }

    // Warm settings & sidebar cache, then verify admin dashboard query count stays bounded
    $this->actingAs($admin)->get('/dashboard')->assertOk();

    DB::flushQueryLog();
    DB::enableQueryLog();
    $this->actingAs($admin)->get('/dashboard')->assertOk();
    $dashboardQueries = count(DB::getQueryLog());
    DB::disableQueryLog();

    expect($dashboardQueries)->toBeLessThanOrEqual(15);

    foreach ([
        '/master/industries',
        '/master/students',
        '/master/teachers',
        '/pkl/applications',
        '/pkl/monitoring',
        '/pkl/grades',
        '/ppdb/admin',
    ] as $adminRoute) {
        $this->actingAs($admin)->get($adminRoute)->assertOk();
    }

    foreach ([
        '/pkl/supervisor/students',
        '/pkl/supervisor/attendances',
        '/pkl/supervisor/journals',
        '/pkl/supervisor/grades',
    ] as $teacherRoute) {
        $this->actingAs($teacherUser)->get($teacherRoute)->assertOk();
    }

    foreach ([
        '/pkl/applications',
        '/pkl/attendance',
        '/pkl/journal',
        '/pkl/my-grade',
    ] as $studentRoute) {
        $this->actingAs($firstStudentUser)->get($studentRoute)->assertOk();
    }
});
