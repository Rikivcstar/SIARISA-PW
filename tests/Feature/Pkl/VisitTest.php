<?php

declare(strict_types=1);

namespace Tests\Feature\Pkl;

use App\Enums\PklApplicationStatus;
use App\Models\AcademicYear;
use App\Models\Industry;
use App\Models\Major;
use App\Models\PklApplication;
use App\Models\PklSupervisor;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use App\Models\Visit;
use Database\Seeders\MajorSeeder;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    $this->withoutVite();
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
        'name' => 'PT Mitra Kunjungan',
        'address' => 'Jl. Raya Cariu No. 2',
        'city' => 'Bogor',
        'is_active' => true,
    ]);

    $this->studentUser = User::factory()->create();
    $this->studentUser->assignRole('student');

    $this->student = Student::create([
        'user_id' => $this->studentUser->id,
        'nis' => '982001',
        'major_id' => $this->major->id,
        'status' => 'active',
    ]);

    $this->application = PklApplication::create([
        'student_id' => $this->student->id,
        'academic_year_id' => $this->academicYear->id,
        'industry_id' => $this->industry->id,
        'status' => PklApplicationStatus::Approved,
    ]);

    $this->teacherUser = User::factory()->create();
    $this->teacherUser->assignRole('teacher');
    $this->teacher = Teacher::create([
        'user_id' => $this->teacherUser->id,
        'nip' => '198800012020011001',
    ]);

    PklSupervisor::create([
        'pkl_application_id' => $this->application->id,
        'teacher_id' => $this->teacher->id,
    ]);
});

test('guest cannot access visit monitoring page', function (): void {
    $this->get('/pkl/supervisor/visits')->assertRedirect('/login');
});

test('assigned teacher can create visit note', function (): void {
    $date = Carbon::now()->toDateString();

    $response = $this->actingAs($this->teacherUser)->post('/pkl/supervisor/visits', [
        'pkl_application_id' => $this->application->id,
        'visit_date' => $date,
        'notes' => 'Siswa aktif bekerja dan pembimbing industri memberi penilaian positif.',
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');

    $this->assertDatabaseHas('visits', [
        'pkl_application_id' => $this->application->id,
        'teacher_id' => $this->teacher->id,
        'visit_date' => $date.' 00:00:00',
        'notes' => 'Siswa aktif bekerja dan pembimbing industri memberi penilaian positif.',
    ]);
});

test('visit note requires date and notes', function (): void {
    $this->actingAs($this->teacherUser)->post('/pkl/supervisor/visits', [
        'pkl_application_id' => $this->application->id,
        'visit_date' => '',
        'notes' => '',
    ])->assertSessionHasErrors(['visit_date', 'notes']);

    $this->assertDatabaseCount('visits', 0);
});

test('unassigned teacher cannot create visit note', function (): void {
    $otherTeacherUser = User::factory()->create();
    $otherTeacherUser->assignRole('teacher');
    $otherTeacher = Teacher::create([
        'user_id' => $otherTeacherUser->id,
        'nip' => '198800012020011002',
    ]);

    $this->actingAs($otherTeacherUser)->post('/pkl/supervisor/visits', [
        'pkl_application_id' => $this->application->id,
        'visit_date' => Carbon::now()->toDateString(),
        'notes' => 'Mencoba mencatat kunjungan siswa yang bukan bimbingannya.',
    ])->assertForbidden();

    $this->assertDatabaseCount('visits', 0);
    expect($otherTeacher->exists)->toBeTrue();
});

test('student and industry supervisor cannot access visit page', function (): void {
    $this->actingAs($this->studentUser)->get('/pkl/supervisor/visits')->assertForbidden();

    $industrySupervisorUser = User::factory()->create();
    $industrySupervisorUser->assignRole('industry_supervisor');

    $this->actingAs($industrySupervisorUser)->get('/pkl/supervisor/visits')->assertForbidden();
});

test('teacher only sees visit page for assigned students while admin sees all', function (): void {
    $otherStudentUser = User::factory()->create();
    $otherStudentUser->assignRole('student');
    $otherStudent = Student::create([
        'user_id' => $otherStudentUser->id,
        'nis' => '982002',
        'major_id' => $this->major->id,
        'status' => 'active',
    ]);

    PklApplication::create([
        'student_id' => $otherStudent->id,
        'academic_year_id' => $this->academicYear->id,
        'industry_id' => $this->industry->id,
        'status' => PklApplicationStatus::Approved,
    ]);

    $admin = User::factory()->create();
    $admin->assignRole('admin');

    $this->actingAs($this->teacherUser)->get('/pkl/supervisor/visits')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('pkl/supervisor/visits')
            ->has('applications.data', 1)
            ->where('canManage', true)
        );

    $this->actingAs($admin)->get('/pkl/supervisor/visits')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('pkl/supervisor/visits')
            ->has('applications.data', 2)
            ->where('canManage', false)
        );
});

test('teacher can update and delete own visit note', function (): void {
    $visit = Visit::create([
        'pkl_application_id' => $this->application->id,
        'teacher_id' => $this->teacher->id,
        'visit_date' => Carbon::now()->subDay()->toDateString(),
        'notes' => 'Catatan awal kunjungan.',
    ]);

    $newDate = Carbon::now()->toDateString();
    $this->actingAs($this->teacherUser)->put("/pkl/supervisor/visits/{$visit->id}", [
        'visit_date' => $newDate,
        'notes' => 'Catatan kunjungan yang sudah diperbarui.',
    ])->assertRedirect();

    $this->assertDatabaseHas('visits', [
        'id' => $visit->id,
        'visit_date' => $newDate.' 00:00:00',
        'notes' => 'Catatan kunjungan yang sudah diperbarui.',
    ]);

    $this->actingAs($this->teacherUser)->delete("/pkl/supervisor/visits/{$visit->id}")
        ->assertRedirect();

    $this->assertDatabaseMissing('visits', ['id' => $visit->id]);
});

test('other teacher cannot update or delete visit note', function (): void {
    $visit = Visit::create([
        'pkl_application_id' => $this->application->id,
        'teacher_id' => $this->teacher->id,
        'visit_date' => Carbon::now()->toDateString(),
        'notes' => 'Catatan kunjungan guru pembimbing.',
    ]);

    $otherTeacherUser = User::factory()->create();
    $otherTeacherUser->assignRole('teacher');
    Teacher::create([
        'user_id' => $otherTeacherUser->id,
        'nip' => '198800012020011003',
    ]);

    $this->actingAs($otherTeacherUser)->put("/pkl/supervisor/visits/{$visit->id}", [
        'visit_date' => Carbon::now()->toDateString(),
        'notes' => 'Upaya mengubah catatan guru lain.',
    ])->assertForbidden();

    $this->actingAs($otherTeacherUser)->delete("/pkl/supervisor/visits/{$visit->id}")
        ->assertForbidden();

    $this->assertDatabaseHas('visits', [
        'id' => $visit->id,
        'notes' => 'Catatan kunjungan guru pembimbing.',
    ]);
});

test('admin can view visit notes but cannot create one as teacher', function (): void {
    Visit::create([
        'pkl_application_id' => $this->application->id,
        'teacher_id' => $this->teacher->id,
        'visit_date' => Carbon::now()->toDateString(),
        'notes' => 'Catatan kunjungan untuk dilihat admin.',
    ]);

    $admin = User::factory()->create();
    $admin->assignRole('admin');

    $this->actingAs($admin)->get('/pkl/supervisor/visits')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('pkl/supervisor/visits')
            ->where('applications.data.0.visits.0.notes', 'Catatan kunjungan untuk dilihat admin.')
        );

    $this->actingAs($admin)->post('/pkl/supervisor/visits', [
        'pkl_application_id' => $this->application->id,
        'visit_date' => Carbon::now()->toDateString(),
        'notes' => 'Admin tidak boleh membuat catatan kunjungan guru.',
    ])->assertForbidden();
});
