<?php

declare(strict_types=1);

namespace Tests\Feature\Pkl;

use App\Enums\PklApplicationStatus;
use App\Enums\PklReportStatus;
use App\Models\AcademicYear;
use App\Models\Industry;
use App\Models\Major;
use App\Models\PklApplication;
use App\Models\PklReport;
use App\Models\PklSupervisor;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Database\Seeders\MajorSeeder;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    $this->seed(RoleAndPermissionSeeder::class);
    $this->seed(MajorSeeder::class);
    Storage::fake('local');
    Storage::fake('public');

    $this->academicYear = AcademicYear::create([
        'name' => '2026/2027',
        'start_date' => '2026-07-01',
        'end_date' => '2027-06-30',
        'is_active' => true,
    ]);

    $this->major = Major::first();

    $this->industry = Industry::create([
        'name' => 'PT Mitra Laporan Akhir',
        'address' => 'Jl. Raya Bogor No. 1',
        'city' => 'Bogor',
        'is_active' => true,
    ]);

    $this->studentUser = User::factory()->create();
    $this->studentUser->assignRole('student');

    $this->student = Student::create([
        'user_id' => $this->studentUser->id,
        'nis' => '981001',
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
        'nip' => '198700012020011001',
    ]);

    PklSupervisor::create([
        'pkl_application_id' => $this->application->id,
        'teacher_id' => $this->teacher->id,
    ]);
});

test('guest cannot access final report page', function (): void {
    $this->get('/pkl/reports')->assertRedirect('/login');
});

test('student can upload final report to private storage', function (): void {
    $file = UploadedFile::fake()->create('laporan-akhir.pdf', 500, 'application/pdf');

    $response = $this->actingAs($this->studentUser)->post('/pkl/reports', [
        'file' => $file,
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');

    $report = PklReport::where('pkl_application_id', $this->application->id)->first();
    expect($report)->not->toBeNull();
    expect($report->status)->toBe(PklReportStatus::Pending);
    expect($report->original_name)->toBe('laporan-akhir.pdf');

    Storage::disk('local')->assertExists($report->file_path);
    Storage::disk('public')->assertMissing($report->file_path);
});

test('final report upload rejects non pdf and oversized files', function (): void {
    $badType = UploadedFile::fake()->create('laporan.pdf', 100, 'text/plain');
    $this->actingAs($this->studentUser)->post('/pkl/reports', ['file' => $badType])
        ->assertSessionHasErrors('file');

    $tooLarge = UploadedFile::fake()->create('laporan.pdf', 11000, 'application/pdf');
    $this->actingAs($this->studentUser)->post('/pkl/reports', ['file' => $tooLarge])
        ->assertSessionHasErrors('file');

    $this->assertDatabaseCount('pkl_reports', 0);
});

test('student without approved placement cannot upload final report', function (): void {
    $this->application->update(['status' => PklApplicationStatus::Submitted]);
    $file = UploadedFile::fake()->create('laporan.pdf', 100, 'application/pdf');

    $this->actingAs($this->studentUser)->post('/pkl/reports', ['file' => $file])
        ->assertRedirect()
        ->assertSessionHas('error');

    $this->assertDatabaseCount('pkl_reports', 0);
});

test('owner teacher and admin can download private final report', function (): void {
    $file = UploadedFile::fake()->create('laporan-akhir.pdf', 100, 'application/pdf');
    $this->actingAs($this->studentUser)->post('/pkl/reports', ['file' => $file]);
    $report = PklReport::firstOrFail();

    $admin = User::factory()->create();
    $admin->assignRole('admin');

    $this->actingAs($this->studentUser)->get("/pkl/reports/{$report->id}/download")
        ->assertOk()
        ->assertDownload('laporan-akhir.pdf');
    $this->actingAs($this->teacherUser)->get("/pkl/reports/{$report->id}/download")
        ->assertOk();
    $this->actingAs($admin)->get("/pkl/reports/{$report->id}/download")
        ->assertOk();
});

test('other student cannot download final report', function (): void {
    $file = UploadedFile::fake()->create('laporan-akhir.pdf', 100, 'application/pdf');
    $this->actingAs($this->studentUser)->post('/pkl/reports', ['file' => $file]);
    $report = PklReport::firstOrFail();

    $otherUser = User::factory()->create();
    $otherUser->assignRole('student');

    $this->actingAs($otherUser)->get("/pkl/reports/{$report->id}/download")
        ->assertForbidden();
});

test('assigned teacher can approve and reject final report', function (): void {
    $file = UploadedFile::fake()->create('laporan-akhir.pdf', 100, 'application/pdf');
    $this->actingAs($this->studentUser)->post('/pkl/reports', ['file' => $file]);
    $report = PklReport::firstOrFail();

    $this->actingAs($this->teacherUser)->put("/pkl/reports/{$report->id}/review", [
        'status' => 'rejected',
    ])->assertSessionHasErrors('review_notes');

    $this->actingAs($this->teacherUser)->put("/pkl/reports/{$report->id}/review", [
        'status' => 'approved',
        'review_notes' => 'Laporan sudah lengkap.',
    ])->assertRedirect();

    $report->refresh();
    expect($report->status)->toBe(PklReportStatus::Approved);
    expect($report->reviewed_by)->toBe($this->teacherUser->id);

    $this->actingAs($this->teacherUser)->put("/pkl/reports/{$report->id}/review", [
        'status' => 'rejected',
        'review_notes' => 'Tambahkan lampiran dokumentasi kegiatan.',
    ])->assertRedirect();

    $report->refresh();
    expect($report->status)->toBe(PklReportStatus::Rejected);
    expect($report->review_notes)->toBe('Tambahkan lampiran dokumentasi kegiatan.');
});

test('student and unrelated teacher cannot review final report', function (): void {
    $file = UploadedFile::fake()->create('laporan-akhir.pdf', 100, 'application/pdf');
    $this->actingAs($this->studentUser)->post('/pkl/reports', ['file' => $file]);
    $report = PklReport::firstOrFail();

    $this->actingAs($this->studentUser)->put("/pkl/reports/{$report->id}/review", [
        'status' => 'approved',
    ])->assertForbidden();

    $otherTeacherUser = User::factory()->create();
    $otherTeacherUser->assignRole('teacher');
    Teacher::create([
        'user_id' => $otherTeacherUser->id,
        'nip' => '198700012020011002',
    ]);

    $this->actingAs($otherTeacherUser)->put("/pkl/reports/{$report->id}/review", [
        'status' => 'approved',
    ])->assertForbidden();
});

test('reuploading final report replaces old file and resets status', function (): void {
    $firstFile = UploadedFile::fake()->create('laporan-v1.pdf', 100, 'application/pdf');
    $this->actingAs($this->studentUser)->post('/pkl/reports', ['file' => $firstFile]);
    $report = PklReport::firstOrFail();
    $oldPath = $report->file_path;

    $this->actingAs($this->teacherUser)->put("/pkl/reports/{$report->id}/review", [
        'status' => 'approved',
    ]);

    $secondFile = UploadedFile::fake()->create('laporan-v2.pdf', 150, 'application/pdf');
    $this->actingAs($this->studentUser)->post('/pkl/reports', ['file' => $secondFile]);

    $report->refresh();
    expect(PklReport::count())->toBe(1);
    expect($report->original_name)->toBe('laporan-v2.pdf');
    expect($report->status)->toBe(PklReportStatus::Pending);
    expect($report->review_notes)->toBeNull();
    expect($report->file_path)->not->toBe($oldPath);
    Storage::disk('local')->assertMissing($oldPath);
    Storage::disk('local')->assertExists($report->file_path);
});
