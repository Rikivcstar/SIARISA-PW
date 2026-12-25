<?php

declare(strict_types=1);

namespace Tests\Feature\Pkl;

use App\Actions\Pkl\SubmitIndustryGradeAction;
use App\Actions\Pkl\SubmitTeacherGradeAction;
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
        'name' => 'XII DKV 1',
        'major_id' => $this->major->id,
        'academic_year_id' => $this->academicYear->id,
    ]);

    $this->industry = Industry::create([
        'name' => 'PT Solusi Teknologi Nusantara',
        'address' => 'Jl. Pajajaran No. 88',
        'city' => 'Bogor',
        'phone' => '0251-888999',
    ]);
});

test('guru pembimbing dapat melihat portal penilaian siswa bimbingan', function () {
    $teacherUser = User::factory()->create();
    $teacherUser->assignRole('teacher');
    Teacher::create([
        'user_id' => $teacherUser->id,
        'nip' => '198501012010011001',
    ]);

    $response = $this->actingAs($teacherUser)->get(route('pkl.supervisor.grades.index'));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('pkl/supervisor/grades'));
});

test('guru pembimbing dapat menginput nilai 40 persen untuk siswa bimbingannya', function () {
    $studentUser = User::factory()->create(['name' => 'Siswa Test']);
    $studentUser->assignRole('student');
    $student = Student::create([
        'user_id' => $studentUser->id,
        'major_id' => $this->major->id,
        'classroom_id' => $this->classroom->id,
        'nis' => '2627001',
    ]);

    $teacherUser = User::factory()->create();
    $teacherUser->assignRole('teacher');
    $teacher = Teacher::create(['user_id' => $teacherUser->id, 'nip' => '198501012010011002']);

    $application = PklApplication::create([
        'student_id' => $student->id,
        'academic_year_id' => $this->academicYear->id,
        'industry_id' => $this->industry->id,
        'start_date' => '2026-08-01',
        'end_date' => '2026-11-30',
        'status' => PklApplicationStatus::Approved,
    ]);

    PklSupervisor::create([
        'pkl_application_id' => $application->id,
        'teacher_id' => $teacher->id,
    ]);

    $response = $this->actingAs($teacherUser)->post(route('pkl.supervisor.grades.store', $application), [
        'grade' => 88.5,
        'notes' => 'Laporan sangat memuaskan.',
    ]);

    $response->assertRedirect();
    $this->assertDatabaseHas('pkl_grades', [
        'pkl_application_id' => $application->id,
        'teacher_grade' => 88.5,
        'teacher_notes' => 'Laporan sangat memuaskan.',
    ]);
});

test('pembimbing industri dapat menginput nilai 60 persen untuk siswa di perusahaannya', function () {
    $studentUser = User::factory()->create();
    $studentUser->assignRole('student');
    $student = Student::create([
        'user_id' => $studentUser->id,
        'major_id' => $this->major->id,
        'classroom_id' => $this->classroom->id,
        'nis' => '2627002',
    ]);

    $indUser = User::factory()->create();
    $indUser->assignRole('industry_supervisor');
    $indSup = IndustrySupervisor::create([
        'user_id' => $indUser->id,
        'industry_id' => $this->industry->id,
        'position' => 'Technical Lead',
    ]);

    $application = PklApplication::create([
        'student_id' => $student->id,
        'academic_year_id' => $this->academicYear->id,
        'industry_id' => $this->industry->id,
        'start_date' => '2026-08-01',
        'end_date' => '2026-11-30',
        'status' => PklApplicationStatus::Approved,
    ]);

    PklSupervisor::create([
        'pkl_application_id' => $application->id,
        'industry_supervisor_id' => $indSup->id,
    ]);

    $response = $this->actingAs($indUser)->post(route('pkl.industry.grades.store', $application), [
        'grade' => 90.0,
        'notes' => 'Kerja sangat cekatan dan disiplin.',
    ]);

    $response->assertRedirect();
    $this->assertDatabaseHas('pkl_grades', [
        'pkl_application_id' => $application->id,
        'industry_grade' => 90.0,
        'industry_notes' => 'Kerja sangat cekatan dan disiplin.',
    ]);
});

test('pembimbing industri tidak dapat menginput nilai guru pembimbing', function () {
    $studentUser = User::factory()->create();
    $studentUser->assignRole('student');
    $student = Student::create([
        'user_id' => $studentUser->id,
        'major_id' => $this->major->id,
        'classroom_id' => $this->classroom->id,
        'nis' => '2627099',
    ]);

    $teacherUser = User::factory()->create();
    $teacherUser->assignRole('teacher');
    $teacher = Teacher::create([
        'user_id' => $teacherUser->id,
        'nip' => '198501012010019999',
    ]);

    $indUser = User::factory()->create();
    $indUser->assignRole('industry_supervisor');
    $indSup = IndustrySupervisor::create([
        'user_id' => $indUser->id,
        'industry_id' => $this->industry->id,
        'position' => 'Supervisor',
    ]);

    $application = PklApplication::create([
        'student_id' => $student->id,
        'academic_year_id' => $this->academicYear->id,
        'industry_id' => $this->industry->id,
        'start_date' => '2026-08-01',
        'end_date' => '2026-11-30',
        'status' => PklApplicationStatus::Approved,
    ]);

    PklSupervisor::create([
        'pkl_application_id' => $application->id,
        'teacher_id' => $teacher->id,
        'industry_supervisor_id' => $indSup->id,
    ]);

    $this->actingAs($indUser)->post(route('pkl.supervisor.grades.store', $application), [
        'grade' => 80,
        'notes' => 'Mencoba mengisi nilai sekolah.',
    ])->assertForbidden();

    $this->assertDatabaseMissing('pkl_grades', ['pkl_application_id' => $application->id]);
});

test('perhitungan otomatis nilai akhir dengan bobot 60 persen industri dan 40 persen sekolah menghasilkan predikat A', function () {
    $studentUser = User::factory()->create();
    $studentUser->assignRole('student');
    $student = Student::create([
        'user_id' => $studentUser->id,
        'major_id' => $this->major->id,
        'classroom_id' => $this->classroom->id,
        'nis' => '2627003',
    ]);

    $application = PklApplication::create([
        'student_id' => $student->id,
        'academic_year_id' => $this->academicYear->id,
        'industry_id' => $this->industry->id,
        'start_date' => '2026-08-01',
        'end_date' => '2026-11-30',
        'status' => PklApplicationStatus::Approved,
    ]);

    $indAction = new SubmitIndustryGradeAction;
    $indAction->execute($application, 90.0);

    $teacherAction = new SubmitTeacherGradeAction;
    $grade = $teacherAction->execute($application, 85.0);

    // (90 * 0.6) + (85 * 0.4) = 54 + 34 = 88.0 -> Predikat A
    expect((float) $grade->final_grade)->toEqual(88.0);
    expect($grade->predicate)->toEqual('A');
    expect($grade->certificate_number)->not()->toBeNull();
});

test('siswa dapat mengakses halaman nilai saya dan mengunduh sertifikat ketika sudah lengkap', function () {
    $studentUser = User::factory()->create(['name' => 'Rizky Siswa']);
    $studentUser->assignRole('student');
    $student = Student::create([
        'user_id' => $studentUser->id,
        'major_id' => $this->major->id,
        'classroom_id' => $this->classroom->id,
        'nis' => '2627004',
    ]);

    $application = PklApplication::create([
        'student_id' => $student->id,
        'academic_year_id' => $this->academicYear->id,
        'industry_id' => $this->industry->id,
        'start_date' => '2026-08-01',
        'end_date' => '2026-11-30',
        'status' => PklApplicationStatus::Approved,
    ]);

    // Grade belum lengkap -> portal bisa diakses, download dicegah (403)
    $responsePortal = $this->actingAs($studentUser)->get(route('pkl.my-grade.index'));
    $responsePortal->assertOk();
    $responsePortal->assertInertia(fn ($page) => $page->component('pkl/my-grade/index'));

    $responseBlocked = $this->actingAs($studentUser)->get(route('pkl.my-grade.certificate'));
    $responseBlocked->assertStatus(403);

    // Lengkapi nilai
    $indAction = new SubmitIndustryGradeAction;
    $indAction->execute($application, 85.0);
    $teacherAction = new SubmitTeacherGradeAction;
    $teacherAction->execute($application, 80.0);

    // Download sekarang berhasil
    $responseDownload = $this->actingAs($studentUser)->get(route('pkl.my-grade.certificate'));
    $responseDownload->assertOk();
    expect($responseDownload->headers->get('content-type'))->toContain('application/pdf');
});

test('admin dapat melihat rekapitulasi nilai dan mengoverride nilai siswa', function () {
    $admin = User::factory()->create();
    $admin->assignRole('admin');

    $studentUser = User::factory()->create(['name' => 'Ahmad Siswa']);
    $studentUser->assignRole('student');
    $student = Student::create([
        'user_id' => $studentUser->id,
        'major_id' => $this->major->id,
        'classroom_id' => $this->classroom->id,
        'nis' => '2627005',
    ]);

    $application = PklApplication::create([
        'student_id' => $student->id,
        'academic_year_id' => $this->academicYear->id,
        'industry_id' => $this->industry->id,
        'start_date' => '2026-08-01',
        'end_date' => '2026-11-30',
        'status' => PklApplicationStatus::Approved,
    ]);

    $responseIndex = $this->actingAs($admin)->get(route('pkl.grades.index'));
    $responseIndex->assertOk();
    $responseIndex->assertInertia(fn ($page) => $page->component('pkl/grades/index'));

    $responseAdminStore = $this->actingAs($admin)->post(route('pkl.grades.admin.store', $application), [
        'industry_grade' => 95.0,
        'teacher_grade' => 92.0,
        'industry_notes' => 'Kinerja luar biasa.',
        'teacher_notes' => 'Presentasi sangat baik.',
    ]);

    $responseAdminStore->assertRedirect();
    $this->assertDatabaseHas('pkl_grades', [
        'pkl_application_id' => $application->id,
        'industry_grade' => 95.0,
        'teacher_grade' => 92.0,
        'final_grade' => 93.8, // (95*0.6)+(92*0.4) = 57 + 36.8 = 93.8
        'predicate' => 'A',
    ]);
});
