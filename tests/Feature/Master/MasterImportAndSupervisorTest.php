<?php

declare(strict_types=1);

use App\Enums\PklApplicationStatus;
use App\Models\AcademicYear;
use App\Models\Classroom;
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
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    $this->seed(RoleAndPermissionSeeder::class);
    $this->seed(MajorSeeder::class);

    $this->admin = User::factory()->create();
    $this->admin->assignRole('admin');

    $this->studentUser = User::factory()->create();
    $this->studentUser->assignRole('student');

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
});

test('admin can download student and teacher excel templates', function (): void {
    $this->actingAs($this->studentUser)
        ->get('/master/students/template')
        ->assertForbidden();

    $this->actingAs($this->admin)
        ->get('/master/students/template')
        ->assertOk();

    $this->actingAs($this->admin)
        ->get('/master/teachers/template')
        ->assertOk();
});

test('admin can import students via csv file', function (): void {
    $csv = implode("\n", [
        'nama,email,nis,nisn,kode_jurusan,nama_kelas,no_hp,alamat,password',
        "Siswa Satu,siswa1@example.com,2026101,0011223344,{$this->major->code},XI DKV 1,08123456789,Jl. Mawar,secret123",
        "Siswa Dua,siswa2@example.com,2026102,,{$this->major->code},,,,",
    ]);

    $file = UploadedFile::fake()->createWithContent('students.csv', $csv);

    $this->actingAs($this->admin)
        ->post('/master/students/import', ['file' => $file])
        ->assertRedirect(route('master.students.index'))
        ->assertSessionHas('success');

    $this->assertDatabaseHas('users', ['email' => 'siswa1@example.com']);
    $this->assertDatabaseHas('students', [
        'nis' => '2026101',
        'classroom_id' => $this->classroom->id,
        'major_id' => $this->major->id,
    ]);
    $this->assertDatabaseHas('students', ['nis' => '2026102']);
});

test('admin can import teachers via csv file', function (): void {
    $csv = implode("\n", [
        'nama,email,nip,no_hp,alamat,password',
        'Guru Satu,guru1@example.com,198001012010011001,08111222333,Cariu,secret123',
        'Guru Dua,guru2@example.com,,,,',
    ]);

    $file = UploadedFile::fake()->createWithContent('teachers.csv', $csv);

    $this->actingAs($this->admin)
        ->post('/master/teachers/import', ['file' => $file])
        ->assertRedirect(route('master.teachers.index'))
        ->assertSessionHas('success');

    $this->assertDatabaseHas('users', ['email' => 'guru1@example.com']);
    $this->assertDatabaseHas('teachers', ['nip' => '198001012010011001']);
    expect(Teacher::count())->toBe(2);
});

test('admin can create, update, and delete industry supervisor accounts', function (): void {
    $industry = Industry::create([
        'name' => 'PT Maju Jaya',
        'address' => 'Jl. Raya Bogor',
        'is_active' => true,
    ]);

    $this->actingAs($this->admin)
        ->post("/master/industries/{$industry->id}/supervisors", [
            'name' => 'Hendra DUDI',
            'email' => 'hendra.dudi@example.com',
            'position' => 'HRD Manager',
            'phone' => '081234567890',
            'password' => 'password123',
        ])
        ->assertRedirect()
        ->assertSessionHas('success');

    $supervisor = IndustrySupervisor::whereHas('user', fn ($q) => $q->where('email', 'hendra.dudi@example.com'))->firstOrFail();
    expect($supervisor->user->hasRole('industry_supervisor'))->toBeTrue();

    $this->actingAs($this->admin)
        ->put("/master/industry-supervisors/{$supervisor->id}", [
            'name' => 'Hendra Updated',
            'email' => 'hendra.dudi@example.com',
            'position' => 'Senior Lead',
            'phone' => '0899887766',
        ])
        ->assertRedirect()
        ->assertSessionHas('success');

    expect($supervisor->fresh()->position)->toBe('Senior Lead');

    // Assign to PKL application -> delete should be blocked
    $student = Student::create([
        'user_id' => $this->studentUser->id,
        'nis' => '2026900',
        'major_id' => $this->major->id,
        'status' => 'active',
    ]);
    $app = PklApplication::create([
        'student_id' => $student->id,
        'industry_id' => $industry->id,
        'academic_year_id' => $this->academicYear->id,
        'status' => PklApplicationStatus::Approved,
    ]);
    $assignment = PklSupervisor::create([
        'pkl_application_id' => $app->id,
        'industry_supervisor_id' => $supervisor->id,
    ]);

    $this->actingAs($this->admin)
        ->delete("/master/industry-supervisors/{$supervisor->id}")
        ->assertRedirect()
        ->assertSessionHas('error');

    $assignment->delete();

    $this->actingAs($this->admin)
        ->delete("/master/industry-supervisors/{$supervisor->id}")
        ->assertRedirect()
        ->assertSessionHas('success');

    $this->assertDatabaseMissing('industry_supervisors', ['id' => $supervisor->id]);
});
