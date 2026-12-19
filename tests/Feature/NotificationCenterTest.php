<?php

declare(strict_types=1);

use App\Enums\PklApplicationStatus;
use App\Enums\PklPeriodStatus;
use App\Models\AcademicYear;
use App\Models\Industry;
use App\Models\Major;
use App\Models\PklApplication;
use App\Models\PklPeriod;
use App\Models\PklPeriodStage;
use App\Models\PklStageQuota;
use App\Models\PklSupervisor;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use App\Notifications\SiarisaDatabaseNotification;
use Database\Seeders\MajorSeeder;
use Database\Seeders\RoleAndPermissionSeeder;

uses(\Illuminate\Foundation\Testing\RefreshDatabase::class);

beforeEach(function (): void {
    $this->seed(RoleAndPermissionSeeder::class);

    $this->user = User::factory()->create();
    $this->user->assignRole('student');
});

test('authenticated user can fetch, mark read, and mark all notifications read', function (): void {
    $this->user->notify(new SiarisaDatabaseNotification(
        title: 'Jurnal Disetujui',
        message: 'Jurnal PKL Anda telah divalidasi.',
        url: '/pkl/journal',
        category: 'pkl',
        tone: 'success',
    ));

    $this->user->notify(new SiarisaDatabaseNotification(
        title: 'Presensi Disetujui',
        message: 'Presensi hari ini disetujui.',
        url: '/pkl/attendance',
        category: 'pkl',
        tone: 'info',
    ));

    $res = $this->actingAs($this->user)->getJson('/notifications');
    $res->assertStatus(200)
        ->assertJsonPath('unread_count', 2)
        ->assertJsonCount(2, 'notifications');

    $firstId = $res->json('notifications.0.id');

    $this->actingAs($this->user)
        ->postJson("/notifications/{$firstId}/read")
        ->assertStatus(200)
        ->assertJsonPath('unread_count', 1);

    $this->actingAs($this->user)
        ->postJson('/notifications/read-all')
        ->assertStatus(200)
        ->assertJsonPath('unread_count', 0);
});

test('guest cannot access notifications endpoint', function (): void {
    $this->getJson('/notifications')->assertStatus(401);
});

test('submitting pkl application notifies admin users', function (): void {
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
    $industry = Industry::create([
        'name' => 'PT Nusantara Tech',
        'address' => 'Jl. Raya Bogor',
        'is_active' => true,
    ]);
    $period = PklPeriod::create([
        'academic_year_id' => $year->id,
        'name' => 'Periode 2026/2027',
        'status' => PklPeriodStatus::Open,
    ]);
    $stage = PklPeriodStage::create([
        'pkl_period_id' => $period->id,
        'name' => 'Gelombang 1',
        'starts_on' => now()->addDay()->toDateString(),
        'ends_on' => now()->addMonths(3)->toDateString(),
    ]);
    PklStageQuota::create([
        'pkl_period_stage_id' => $stage->id,
        'industry_id' => $industry->id,
        'major_id' => $major->id,
        'quota' => 5,
    ]);

    $student = Student::create([
        'user_id' => $this->user->id,
        'nis' => '2026999',
        'major_id' => $major->id,
        'status' => 'active',
    ]);

    $this->actingAs($this->user)->post('/pkl/applications', [
        'industry_id' => $industry->id,
        'pkl_period_stage_id' => $stage->id,
    ])->assertRedirect('/pkl/applications');

    $this->actingAs($admin)->getJson('/notifications')
        ->assertStatus(200)
        ->assertJsonPath('unread_count', 1)
        ->assertJsonPath('notifications.0.title', 'Pengajuan PKL Baru');
});

test('submitting pkl journal notifies assigned supervisor', function (): void {
    $this->seed(MajorSeeder::class);

    $teacherUser = User::factory()->create();
    $teacherUser->assignRole('teacher');
    $teacher = Teacher::create(['user_id' => $teacherUser->id, 'nip' => '19880101']);

    $year = AcademicYear::create([
        'name' => '2026/2027',
        'start_date' => '2026-07-01',
        'end_date' => '2027-06-30',
        'is_active' => true,
    ]);
    $major = Major::first();
    $industry = Industry::create([
        'name' => 'PT Nusantara Tech',
        'address' => 'Jl. Raya Bogor',
        'is_active' => true,
    ]);
    $student = Student::create([
        'user_id' => $this->user->id,
        'nis' => '2026888',
        'major_id' => $major->id,
        'status' => 'active',
    ]);
    $application = PklApplication::create([
        'student_id' => $student->id,
        'industry_id' => $industry->id,
        'academic_year_id' => $year->id,
        'status' => PklApplicationStatus::Approved,
    ]);
    PklSupervisor::create([
        'pkl_application_id' => $application->id,
        'teacher_id' => $teacher->id,
    ]);

    $this->actingAs($this->user)->post('/pkl/journal', [
        'date' => now()->toDateString(),
        'activity' => 'Membuat desain antarmuka modul PKL',
    ])->assertRedirect();

    $this->actingAs($teacherUser)->getJson('/notifications')
        ->assertStatus(200)
        ->assertJsonPath('unread_count', 1)
        ->assertJsonPath('notifications.0.title', 'Jurnal PKL Baru');
});
