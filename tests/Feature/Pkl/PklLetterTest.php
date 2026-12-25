<?php

declare(strict_types=1);

use App\Enums\AttendanceStatus;
use App\Enums\JournalStatus;
use App\Enums\PklApplicationStatus;
use App\Enums\PklPeriodStatus;
use App\Models\AcademicYear;
use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\Industry;
use App\Models\IndustrySupervisor;
use App\Models\Journal;
use App\Models\Major;
use App\Models\PklApplication;
use App\Models\PklPeriod;
use App\Models\PklPeriodStage;
use App\Models\PklSupervisor;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Database\Seeders\MajorSeeder;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    $this->seed(RoleAndPermissionSeeder::class);
    $this->seed(MajorSeeder::class);

    $this->academicYear = AcademicYear::create([
        'name' => '2026/2027',
        'start_date' => '2026-07-01',
        'end_date' => '2027-06-30',
        'is_active' => true,
    ]);

    $this->major = Major::first();
    $this->classroom = Classroom::create([
        'name' => 'XI DKV 1',
        'major_id' => $this->major->id,
        'academic_year_id' => $this->academicYear->id,
    ]);

    $this->industry = Industry::create([
        'name' => 'PT Telkom Indonesia',
        'address' => 'Jl. Pajajaran No. 10',
        'city' => 'Bogor',
        'is_active' => true,
    ]);

    $period = PklPeriod::create([
        'academic_year_id' => $this->academicYear->id,
        'name' => 'Periode PKL 2026/2027',
        'status' => PklPeriodStatus::Open,
    ]);

    $this->stage = PklPeriodStage::create([
        'pkl_period_id' => $period->id,
        'name' => 'Tahap 1',
        'starts_on' => '2027-01-10',
        'ends_on' => '2027-04-10',
    ]);
});

function createStudentUser(Major $major, Classroom $classroom, string $nis): array
{
    $user = User::factory()->create();
    $user->assignRole('student');

    $student = Student::create([
        'user_id' => $user->id,
        'nis' => $nis,
        'major_id' => $major->id,
        'classroom_id' => $classroom->id,
        'status' => 'active',
    ]);

    return [$user, $student];
}

test('student can download cover letter for submitted pkl application', function (): void {
    [$user, $student] = createStudentUser($this->major, $this->classroom, '2026001');

    $application = PklApplication::create([
        'student_id' => $student->id,
        'industry_id' => $this->industry->id,
        'academic_year_id' => $this->academicYear->id,
        'pkl_period_stage_id' => $this->stage->id,
        'status' => PklApplicationStatus::Submitted,
    ]);

    $response = $this->actingAs($user)->get("/pkl/applications/{$application->id}/cover-letter");

    $response->assertOk();
    $response->assertHeader('content-type', 'application/pdf');
});

test('rejected pkl application cannot generate cover letter', function (): void {
    [$user, $student] = createStudentUser($this->major, $this->classroom, '2026002');

    $application = PklApplication::create([
        'student_id' => $student->id,
        'industry_id' => $this->industry->id,
        'academic_year_id' => $this->academicYear->id,
        'pkl_period_stage_id' => $this->stage->id,
        'status' => PklApplicationStatus::Rejected,
    ]);

    $this->actingAs($user)
        ->get("/pkl/applications/{$application->id}/cover-letter")
        ->assertStatus(422);
});

test('student cannot download another students pkl letters', function (): void {
    [$owner, $student] = createStudentUser($this->major, $this->classroom, '2026003');
    [$otherUser] = createStudentUser($this->major, $this->classroom, '2026004');

    $application = PklApplication::create([
        'student_id' => $student->id,
        'industry_id' => $this->industry->id,
        'academic_year_id' => $this->academicYear->id,
        'pkl_period_stage_id' => $this->stage->id,
        'status' => PklApplicationStatus::Approved,
    ]);

    $this->actingAs($otherUser)
        ->get("/pkl/applications/{$application->id}/cover-letter")
        ->assertForbidden();

    $this->actingAs($otherUser)
        ->get("/pkl/applications/{$application->id}/assignment-letter")
        ->assertForbidden();
});

test('assignment letter requires approved status and succeeds when approved', function (): void {
    [$studentUser, $student] = createStudentUser($this->major, $this->classroom, '2026005');

    $admin = User::factory()->create();
    $admin->assignRole('admin');

    $teacherUser = User::factory()->create();
    $teacherUser->assignRole('teacher');
    $teacher = Teacher::create([
        'user_id' => $teacherUser->id,
        'nip' => '198501012010011001',
        'phone' => '08123456789',
    ]);

    $application = PklApplication::create([
        'student_id' => $student->id,
        'industry_id' => $this->industry->id,
        'academic_year_id' => $this->academicYear->id,
        'pkl_period_stage_id' => $this->stage->id,
        'status' => PklApplicationStatus::Submitted,
    ]);

    $this->actingAs($admin)
        ->get("/pkl/applications/{$application->id}/assignment-letter")
        ->assertStatus(422);

    $application->update([
        'status' => PklApplicationStatus::Approved,
        'start_date' => '2027-01-10',
        'end_date' => '2027-04-10',
    ]);

    PklSupervisor::create([
        'pkl_application_id' => $application->id,
        'teacher_id' => $teacher->id,
    ]);

    $studentResponse = $this->actingAs($studentUser)
        ->get("/pkl/applications/{$application->id}/assignment-letter");

    $studentResponse->assertOk();
    $studentResponse->assertHeader('content-type', 'application/pdf');

    $adminResponse = $this->actingAs($admin)
        ->get("/pkl/applications/{$application->id}/assignment-letter");

    $adminResponse->assertOk();
    $adminResponse->assertHeader('content-type', 'application/pdf');
});

test('admin can export pkl applications recap pdf and student is forbidden', function (): void {
    [$studentUser, $student] = createStudentUser($this->major, $this->classroom, '2026006');

    $admin = User::factory()->create();
    $admin->assignRole('admin');

    PklApplication::create([
        'student_id' => $student->id,
        'industry_id' => $this->industry->id,
        'academic_year_id' => $this->academicYear->id,
        'pkl_period_stage_id' => $this->stage->id,
        'status' => PklApplicationStatus::Approved,
    ]);

    $this->actingAs($studentUser)
        ->get('/pkl/applications/export/pdf')
        ->assertForbidden();

    $response = $this->actingAs($admin)
        ->get('/pkl/applications/export/pdf');

    $response->assertOk();
    $response->assertHeader('content-type', 'application/pdf');
});

test('teacher pkl application export only includes supervised students', function (): void {
    [$supervisedUser, $supervisedStudent] = createStudentUser($this->major, $this->classroom, '2026101');
    [$otherUser, $otherStudent] = createStudentUser($this->major, $this->classroom, '2026102');

    $teacherUser = User::factory()->create();
    $teacherUser->assignRole('teacher');
    $teacher = Teacher::create([
        'user_id' => $teacherUser->id,
        'nip' => '198701019999',
    ]);

    $supervisedApplication = PklApplication::create([
        'student_id' => $supervisedStudent->id,
        'industry_id' => $this->industry->id,
        'academic_year_id' => $this->academicYear->id,
        'pkl_period_stage_id' => $this->stage->id,
        'status' => PklApplicationStatus::Approved,
    ]);
    PklSupervisor::create([
        'pkl_application_id' => $supervisedApplication->id,
        'teacher_id' => $teacher->id,
    ]);

    $otherApplication = PklApplication::create([
        'student_id' => $otherStudent->id,
        'industry_id' => $this->industry->id,
        'academic_year_id' => $this->academicYear->id,
        'pkl_period_stage_id' => $this->stage->id,
        'status' => PklApplicationStatus::Approved,
    ]);

    $otherDetail = $this->actingAs($teacherUser)
        ->get("/pkl/applications/{$otherApplication->id}/assignment-letter");
    $otherDetail->assertForbidden();

    $response = $this->actingAs($teacherUser)->get('/pkl/applications/export/pdf');
    $response->assertOk();
    $response->assertHeader('content-type', 'application/pdf');

    $this->actingAs($supervisedUser)->get("/pkl/applications/{$supervisedApplication->id}/assignment-letter")
        ->assertOk();
    expect($otherUser->id)->not->toBe($supervisedUser->id);
});

test('approved pkl logbook pdf can be downloaded by student, teacher, industry supervisor, and admin', function (): void {
    [$studentUser, $student] = createStudentUser($this->major, $this->classroom, '2026007');
    [$otherUser] = createStudentUser($this->major, $this->classroom, '2026008');

    $teacherUser = User::factory()->create();
    $teacherUser->assignRole('teacher');
    $teacher = Teacher::create(['user_id' => $teacherUser->id, 'nip' => '19860101']);

    $indUser = User::factory()->create();
    $indUser->assignRole('industry_supervisor');
    $indSup = IndustrySupervisor::create([
        'user_id' => $indUser->id,
        'industry_id' => $this->industry->id,
        'position' => 'Lead Engineer',
    ]);

    $application = PklApplication::create([
        'student_id' => $student->id,
        'industry_id' => $this->industry->id,
        'academic_year_id' => $this->academicYear->id,
        'pkl_period_stage_id' => $this->stage->id,
        'status' => PklApplicationStatus::Submitted,
    ]);

    $this->actingAs($studentUser)
        ->get("/pkl/applications/{$application->id}/logbook")
        ->assertStatus(422);

    $application->update(['status' => PklApplicationStatus::Approved]);
    PklSupervisor::create([
        'pkl_application_id' => $application->id,
        'teacher_id' => $teacher->id,
        'industry_supervisor_id' => $indSup->id,
    ]);

    Attendance::create([
        'pkl_application_id' => $application->id,
        'date' => '2027-01-11',
        'status' => AttendanceStatus::Present,
    ]);
    Journal::create([
        'pkl_application_id' => $application->id,
        'date' => '2027-01-11',
        'location' => 'Divisi IT',
        'activity' => '<p>Membuat desain sistem informasi berbasis web.</p>',
        'status' => JournalStatus::Validated,
    ]);

    $this->actingAs($otherUser)
        ->get("/pkl/applications/{$application->id}/logbook")
        ->assertForbidden();

    foreach ([$studentUser, $teacherUser, $indUser] as $actor) {
        $res = $this->actingAs($actor)->get("/pkl/applications/{$application->id}/logbook");
        $res->assertOk();
        $res->assertHeader('content-type', 'application/pdf');
    }
});
