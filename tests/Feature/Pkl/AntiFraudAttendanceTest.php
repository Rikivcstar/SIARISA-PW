<?php

declare(strict_types=1);

use App\Enums\PklApplicationStatus;
use App\Models\AcademicYear;
use App\Models\Attendance;
use App\Models\Industry;
use App\Models\IndustrySupervisor;
use App\Models\Major;
use App\Models\PklApplication;
use App\Models\PklSupervisor;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Database\Seeders\MajorSeeder;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(\Illuminate\Foundation\Testing\RefreshDatabase::class);

beforeEach(function (): void {
    $this->seed(RoleAndPermissionSeeder::class);
    $this->seed(MajorSeeder::class);
    Storage::fake('local');

    $this->academicYear = AcademicYear::create([
        'name'       => '2026/2027',
        'start_date' => '2026-07-01',
        'end_date'   => '2027-06-30',
        'is_active'  => true,
    ]);

    // Industry with geofence coordinates (Bogor)
    $this->industry = Industry::create([
        'name'          => 'PT Geofence Test',
        'address'       => 'Jl. Pajajaran Bogor',
        'city'          => 'Bogor',
        'latitude'      => -6.5971470,
        'longitude'     => 106.8060390,
        'radius_meters' => 150,
        'is_active'     => true,
    ]);

    $this->studentUser = User::factory()->create();
    $this->studentUser->assignRole('student');
    $this->student = Student::create([
        'user_id'  => $this->studentUser->id,
        'nis'      => '20260001',
        'major_id' => Major::first()->id,
        'status'   => 'active',
    ]);

    $this->supervisorUser = User::factory()->create();
    $this->supervisorUser->assignRole('industry_supervisor');
    $this->industrySupervisor = IndustrySupervisor::create([
        'user_id'     => $this->supervisorUser->id,
        'industry_id' => $this->industry->id,
        'position'    => 'Mentor',
    ]);

    $this->teacherUser = User::factory()->create();
    $this->teacherUser->assignRole('teacher');
    $this->teacher = Teacher::create([
        'user_id' => $this->teacherUser->id,
        'nip'     => '19800101',
    ]);

    $this->application = PklApplication::create([
        'student_id'       => $this->student->id,
        'industry_id'      => $this->industry->id,
        'academic_year_id' => $this->academicYear->id,
        'status'           => PklApplicationStatus::Approved,
        'start_date'       => now()->subMonth(),
        'end_date'         => now()->addMonths(3),
    ]);

    PklSupervisor::create([
        'pkl_application_id'     => $this->application->id,
        'teacher_id'             => $this->teacher->id,
        'industry_supervisor_id' => $this->industrySupervisor->id,
    ]);
});

test('geofence rejects check-in without gps coordinates when industry has geofence', function (): void {
    $this->actingAs($this->studentUser)->post('/pkl/attendance', [
        'date'   => now()->toDateString(),
        'status' => 'present',
    ])->assertSessionHasErrors('location');
});

test('geofence rejects check-in outside industry radius', function (): void {
    $this->actingAs($this->studentUser)->post('/pkl/attendance', [
        'date'      => now()->toDateString(),
        'status'    => 'present',
        'latitude'  => -6.2000000, // Jakarta (~45km away)
        'longitude' => 106.8166660,
    ])->assertSessionHasErrors('location');
});

test('student can check-in within geofence radius with selfie photo and ip tracking', function (): void {
    $photo = UploadedFile::fake()->image('selfie.jpg', 400, 400);

    $this->actingAs($this->studentUser)->post('/pkl/attendance', [
        'date'      => now()->toDateString(),
        'status'    => 'present',
        'latitude'  => -6.5972000, // ~6 meters from industry
        'longitude' => 106.8061000,
        'photo'     => $photo,
    ])->assertRedirect();

    $attendance = Attendance::where('pkl_application_id', $this->application->id)->first();
    expect($attendance)->not->toBeNull();
    expect($attendance->check_in_distance_m)->toBeLessThanOrEqual(50);
    expect($attendance->check_in_photo)->not->toBeNull();
    expect($attendance->validation_status)->toBe('pending');
    expect($attendance->ip_address)->not->toBeNull();
    Storage::disk('local')->assertExists($attendance->check_in_photo);

    // Owner & supervisor can access photo, unrelated user gets 403
    $this->actingAs($this->studentUser)->get("/pkl/attendance/{$attendance->id}/photo/check_in")->assertStatus(200);
    $this->actingAs($this->supervisorUser)->get("/pkl/attendance/{$attendance->id}/photo/check_in")->assertStatus(200);

    $otherStudent = User::factory()->create();
    $otherStudent->assignRole('student');
    $this->actingAs($otherStudent)->get("/pkl/attendance/{$attendance->id}/photo/check_in")->assertStatus(403);
});

test('industry supervisor can view and approve student attendance', function (): void {
    $attendance = Attendance::create([
        'pkl_application_id'  => $this->application->id,
        'date'                => now()->toDateString(),
        'status'              => 'present',
        'check_in'            => '08:00',
        'check_in_distance_m' => 12,
        'validation_status'   => 'pending',
    ]);

    $this->actingAs($this->supervisorUser)->get('/pkl/industry/attendances')->assertStatus(200);
    $this->actingAs($this->teacherUser)->get('/pkl/supervisor/attendances')->assertStatus(200);

    $this->actingAs($this->supervisorUser)
        ->put("/pkl/supervisor/attendances/{$attendance->id}/validate", [
            'validation_status' => 'approved',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('attendances', [
        'id'                => $attendance->id,
        'validation_status' => 'approved',
        'validated_by'      => $this->supervisorUser->id,
    ]);
});

test('student cannot check-out before configured check-out start time', function (): void {
    App\Models\Setting::setValue('pkl_check_out_time', '23:59');

    $attendance = Attendance::create([
        'pkl_application_id' => $this->application->id,
        'date'               => now()->toDateString(),
        'status'             => 'present',
        'check_in'           => '08:00',
    ]);

    $this->actingAs($this->studentUser)
        ->put("/pkl/attendance/{$attendance->id}", [
            'check_out' => '10:00',
            'latitude'  => -6.5972000,
            'longitude' => 106.8061000,
        ])
        ->assertSessionHasErrors('check_out');
});
