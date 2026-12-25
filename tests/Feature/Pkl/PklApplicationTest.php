<?php

declare(strict_types=1);

use App\Enums\PklApplicationStatus;
use App\Enums\PklPeriodStatus;
use App\Enums\PklPlacementStage;
use App\Models\AcademicYear;
use App\Models\Industry;
use App\Models\IndustrySupervisor;
use App\Models\Major;
use App\Models\PklApplication;
use App\Models\PklPeriod;
use App\Models\PklPeriodStage;
use App\Models\PklStageQuota;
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

    $this->industry = Industry::create([
        'name' => 'PT Telekomunikasi Indonesia',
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
        'name' => 'Gelombang 1',
        'starts_on' => '2027-01-01',
        'ends_on' => '2027-04-30',
    ]);
    $this->quota = PklStageQuota::create([
        'pkl_period_stage_id' => $this->stage->id,
        'industry_id' => $this->industry->id,
        'major_id' => $this->major->id,
        'quota' => 20,
    ]);
});

test('unauthenticated user cannot access pkl applications', function (): void {
    $response = $this->get('/pkl/applications');
    $response->assertRedirect('/login');
});

test('student can view their pkl application portal', function (): void {
    $user = User::factory()->create();
    $user->assignRole('student');

    $student = Student::create([
        'user_id' => $user->id,
        'nis' => '12345',
        'major_id' => $this->major->id,
        'status' => 'active',
    ]);

    $response = $this->actingAs($user)->get('/pkl/applications');
    $response->assertOk();
});

test('student can submit pkl application', function (): void {
    $user = User::factory()->create();
    $user->assignRole('student');

    $student = Student::create([
        'user_id' => $user->id,
        'nis' => '12345',
        'major_id' => $this->major->id,
        'status' => 'active',
    ]);

    $response = $this->actingAs($user)->post('/pkl/applications', [
        'industry_id' => $this->industry->id,
        'pkl_period_stage_id' => $this->stage->id,
        'start_date' => '2026-08-01',
        'end_date' => '2026-11-30',
    ]);

    $response->assertRedirect('/pkl/applications');
    $response->assertSessionHas('success');

    $this->assertDatabaseHas('pkl_applications', [
        'student_id' => $student->id,
        'industry_id' => $this->industry->id,
        'academic_year_id' => $this->academicYear->id,
        'status' => PklApplicationStatus::Submitted->value,
    ]);
});

test('student cannot submit duplicate application in same academic year', function (): void {
    $user = User::factory()->create();
    $user->assignRole('student');

    $student = Student::create([
        'user_id' => $user->id,
        'nis' => '12345',
        'major_id' => $this->major->id,
        'status' => 'active',
    ]);

    PklApplication::create([
        'student_id' => $student->id,
        'industry_id' => $this->industry->id,
        'academic_year_id' => $this->academicYear->id,
        'status' => PklApplicationStatus::Submitted,
    ]);

    $response = $this->actingAs($user)->post('/pkl/applications', [
        'industry_id' => $this->industry->id,
        'pkl_period_stage_id' => $this->stage->id,
        'start_date' => '2026-08-01',
        'end_date' => '2026-11-30',
    ]);

    $response->assertSessionHasErrors('industry_id');
});

test('student can cancel their submitted pkl application', function (): void {
    $user = User::factory()->create();
    $user->assignRole('student');

    $student = Student::create([
        'user_id' => $user->id,
        'nis' => '12345',
        'major_id' => $this->major->id,
        'status' => 'active',
    ]);

    $app = PklApplication::create([
        'student_id' => $student->id,
        'industry_id' => $this->industry->id,
        'academic_year_id' => $this->academicYear->id,
        'status' => PklApplicationStatus::Submitted,
    ]);

    $response = $this->actingAs($user)->delete("/pkl/applications/{$app->id}");

    $response->assertRedirect('/pkl/applications');
    $this->assertDatabaseMissing('pkl_applications', ['id' => $app->id]);
});

test('admin can view all applications list and kpis', function (): void {
    $admin = User::factory()->create();
    $admin->assignRole('admin');

    $response = $this->actingAs($admin)->get('/pkl/applications');
    $response->assertOk();
});

test('teacher only sees applications of supervised students', function (): void {
    $teacherUser = User::factory()->create();
    $teacherUser->assignRole('teacher');
    $teacher = Teacher::create([
        'user_id' => $teacherUser->id,
        'nip' => '198001019999',
    ]);

    $supervisedUser = User::factory()->create();
    $supervisedUser->assignRole('student');
    $supervisedStudent = Student::create([
        'user_id' => $supervisedUser->id,
        'nis' => '90001',
        'major_id' => $this->major->id,
        'status' => 'active',
    ]);

    $otherUser = User::factory()->create();
    $otherUser->assignRole('student');
    $otherStudent = Student::create([
        'user_id' => $otherUser->id,
        'nis' => '90002',
        'major_id' => $this->major->id,
        'status' => 'active',
    ]);

    $supervisedApplication = PklApplication::create([
        'student_id' => $supervisedStudent->id,
        'industry_id' => $this->industry->id,
        'academic_year_id' => $this->academicYear->id,
        'pkl_period_stage_id' => $this->stage->id,
        'status' => PklApplicationStatus::Submitted,
    ]);

    $otherApplication = PklApplication::create([
        'student_id' => $otherStudent->id,
        'industry_id' => $this->industry->id,
        'academic_year_id' => $this->academicYear->id,
        'pkl_period_stage_id' => $this->stage->id,
        'status' => PklApplicationStatus::Submitted,
    ]);

    $supervisedApplication->supervisor()->create(['teacher_id' => $teacher->id]);

    $this->actingAs($teacherUser)->get('/pkl/applications')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('pkl/applications/index')
            ->where('applications.total', 1)
            ->where('applications.data.0.id', $supervisedApplication->id)
            ->where('kpi.total', 1)
            ->where('students', []));

    expect($otherApplication->id)->not->toBe($supervisedApplication->id);
});

test('admin verification sends a student application to headmaster approval', function (): void {
    $admin = User::factory()->create();
    $admin->assignRole('admin');

    $studentUser = User::factory()->create();
    $student = Student::create([
        'user_id' => $studentUser->id,
        'nis' => '12345',
        'major_id' => $this->major->id,
        'status' => 'active',
    ]);

    $app = PklApplication::create([
        'student_id' => $student->id,
        'industry_id' => $this->industry->id,
        'academic_year_id' => $this->academicYear->id,
        'pkl_period_stage_id' => $this->stage->id,
        'status' => PklApplicationStatus::Submitted,
    ]);

    $response = $this->actingAs($admin)->put("/pkl/applications/{$app->id}/verify", [
        'status' => 'approved',
        'start_date' => '2026-08-01',
        'end_date' => '2026-11-30',
    ]);

    $response->assertRedirect('/pkl/applications');
    $response->assertSessionHas('success');

    expect($app->fresh()->status)->toBe(PklApplicationStatus::Submitted)
        ->and($app->fresh()->placement_stage)->toBe(PklPlacementStage::PendingHeadmaster);
});

test('headmaster gives the final placement approval after admin verification', function (): void {
    $admin = User::factory()->create();
    $admin->assignRole('admin');
    $studentUser = User::factory()->create();
    $student = Student::create([
        'user_id' => $studentUser->id,
        'nis' => '45678',
        'major_id' => $this->major->id,
        'status' => 'active',
    ]);
    $application = PklApplication::create([
        'student_id' => $student->id,
        'industry_id' => $this->industry->id,
        'academic_year_id' => $this->academicYear->id,
        'pkl_period_stage_id' => $this->stage->id,
        'status' => PklApplicationStatus::Submitted,
        'placement_stage' => PklPlacementStage::PendingHeadmaster,
        'start_date' => $this->stage->starts_on,
        'end_date' => $this->stage->ends_on,
    ]);

    $headmaster = User::factory()->create();
    $headmaster->assignRole('headmaster');
    $this->actingAs($headmaster)->put("/pkl/applications/{$application->id}/approve-stage", ['decision' => 'approved', 'note' => 'Disetujui'])
        ->assertRedirect('/pkl/applications');
    expect($application->fresh()->status)->toBe(PklApplicationStatus::Approved)
        ->and($application->fresh()->placement_stage)->toBe(PklPlacementStage::Approved)
        ->and($application->fresh()->start_date->toDateString())->toBe($this->stage->starts_on->toDateString())
        ->and($application->placementApprovals()->count())->toBe(1);
});

test('school can propose a placement for a student without an application', function (): void {
    $admin = User::factory()->create();
    $admin->assignRole('admin');
    $studentUser = User::factory()->create();
    $student = Student::create([
        'user_id' => $studentUser->id,
        'nis' => '56789',
        'major_id' => $this->major->id,
        'status' => 'active',
    ]);

    $this->actingAs($admin)->post('/pkl/applications/school-placement', [
        'student_id' => $student->id,
        'industry_id' => $this->industry->id,
        'pkl_period_stage_id' => $this->stage->id,
    ])->assertRedirect('/pkl/applications');

    $this->assertDatabaseHas('pkl_applications', [
        'student_id' => $student->id,
        'source' => 'school',
        'placement_stage' => PklPlacementStage::PendingHeadmaster->value,
        'status' => PklApplicationStatus::Submitted->value,
    ]);
});

test('submitted placement holds the last dudi quota slot', function (): void {
    $this->quota->update(['quota' => 1]);

    $firstUser = User::factory()->create();
    $firstUser->assignRole('student');
    $firstStudent = Student::create([
        'user_id' => $firstUser->id,
        'nis' => '67890',
        'major_id' => $this->major->id,
        'status' => 'active',
    ]);
    $this->actingAs($firstUser)->post('/pkl/applications', [
        'industry_id' => $this->industry->id,
        'pkl_period_stage_id' => $this->stage->id,
    ])->assertSessionHas('success');

    $secondUser = User::factory()->create();
    $secondUser->assignRole('student');
    $secondStudent = Student::create([
        'user_id' => $secondUser->id,
        'nis' => '67891',
        'major_id' => $this->major->id,
        'status' => 'active',
    ]);
    $this->actingAs($secondUser)->post('/pkl/applications', [
        'industry_id' => $this->industry->id,
        'pkl_period_stage_id' => $this->stage->id,
    ])->assertSessionHasErrors('industry_id');

    $this->assertDatabaseHas('pkl_applications', ['student_id' => $firstStudent->id]);
    $this->assertDatabaseMissing('pkl_applications', ['student_id' => $secondStudent->id]);
});

test('admin can reject a student application with reason', function (): void {
    $admin = User::factory()->create();
    $admin->assignRole('admin');

    $studentUser = User::factory()->create();
    $student = Student::create([
        'user_id' => $studentUser->id,
        'nis' => '12345',
        'major_id' => $this->major->id,
        'status' => 'active',
    ]);

    $app = PklApplication::create([
        'student_id' => $student->id,
        'industry_id' => $this->industry->id,
        'academic_year_id' => $this->academicYear->id,
        'status' => PklApplicationStatus::Submitted,
    ]);

    $response = $this->actingAs($admin)->put("/pkl/applications/{$app->id}/verify", [
        'status' => 'rejected',
        'rejection_reason' => 'Kuota mitra industri sudah penuh untuk jurusan ini.',
    ]);

    $response->assertRedirect('/pkl/applications');
    $response->assertSessionHas('success');

    $refreshed = $app->fresh();
    expect($refreshed->status)->toBe(PklApplicationStatus::Rejected)
        ->and($refreshed->rejection_reason)->toBe('Kuota mitra industri sudah penuh untuk jurusan ini.');
});

test('admin can assign school teacher and industry supervisor', function (): void {
    $admin = User::factory()->create();
    $admin->assignRole('admin');

    $studentUser = User::factory()->create();
    $student = Student::create([
        'user_id' => $studentUser->id,
        'nis' => '12345',
        'major_id' => $this->major->id,
        'status' => 'active',
    ]);

    $teacherUser = User::factory()->create();
    $teacher = Teacher::create([
        'user_id' => $teacherUser->id,
        'nip' => '19800101',
    ]);

    $indSupUser = User::factory()->create();
    $indSup = IndustrySupervisor::create([
        'user_id' => $indSupUser->id,
        'industry_id' => $this->industry->id,
        'position' => 'Lead Engineer',
    ]);

    $app = PklApplication::create([
        'student_id' => $student->id,
        'industry_id' => $this->industry->id,
        'academic_year_id' => $this->academicYear->id,
        'status' => PklApplicationStatus::Approved,
    ]);

    $response = $this->actingAs($admin)->put("/pkl/applications/{$app->id}/assign-supervisors", [
        'teacher_id' => $teacher->id,
        'industry_supervisor_id' => $indSup->id,
    ]);

    $response->assertRedirect('/pkl/applications');
    $response->assertSessionHas('success');

    $this->assertDatabaseHas('pkl_supervisors', [
        'pkl_application_id' => $app->id,
        'teacher_id' => $teacher->id,
        'industry_supervisor_id' => $indSup->id,
    ]);
});
