<?php

declare(strict_types=1);

use App\Enums\PpdbApplicantStatus;
use App\Enums\PpdbDocumentStatus;
use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\Major;
use App\Models\PpdbApplicant;
use App\Models\PpdbDocument;
use App\Models\PpdbWave;
use App\Models\Student;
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

    $this->wave = PpdbWave::create([
        'name' => 'Gelombang Test',
        'quota_dkv' => 10,
        'quota_mplb' => 10,
        'quota_lps' => 10,
        'open_at' => now()->subDay(),
        'close_at' => now()->addMonth(),
        'is_active' => true,
    ]);

    $this->admin = User::factory()->create();
    $this->admin->assignRole('admin');

    $this->applicantUser = User::factory()->create();
    $this->applicantUser->assignRole('applicant');

    $this->major = Major::first();
});

// ═══════════════════════════════════════════════════════════════════════
// PPDB Waves
// ═══════════════════════════════════════════════════════════════════════

test('admin can view ppdb waves index', function (): void {
    $response = $this->actingAs($this->admin)->get('/ppdb/waves');
    $response->assertStatus(200);
});

test('admin can create a ppdb wave', function (): void {
    $this->actingAs($this->admin)->post('/ppdb/waves', [
        'name' => 'Gelombang Baru',
        'quota_dkv' => 36,
        'quota_mplb' => 36,
        'quota_lps' => 36,
        'open_at' => now()->addDays(5)->toDateTimeLocalString(),
        'close_at' => now()->addMonths(2)->toDateTimeLocalString(),
    ])->assertRedirect();

    $this->assertDatabaseHas('ppdb_waves', ['name' => 'Gelombang Baru']);
});

test('admin can toggle wave active status', function (): void {
    $this->actingAs($this->admin)
        ->post("/ppdb/waves/{$this->wave->id}/toggle-active")
        ->assertRedirect();

    // The wave was active, so it should now be inactive
    $this->assertDatabaseHas('ppdb_waves', ['id' => $this->wave->id, 'is_active' => false]);
});

test('admin can delete a ppdb wave', function (): void {
    $emptyWave = PpdbWave::create([
        'name' => 'Hapus Ini', 'quota_dkv' => 0, 'quota_mplb' => 0, 'quota_lps' => 0,
        'open_at' => now(), 'close_at' => now()->addDay(), 'is_active' => false,
    ]);

    $this->actingAs($this->admin)->delete("/ppdb/waves/{$emptyWave->id}")->assertRedirect();
    $this->assertDatabaseMissing('ppdb_waves', ['id' => $emptyWave->id]);
});

// ═══════════════════════════════════════════════════════════════════════
// Applicant Portal – Biodata
// ═══════════════════════════════════════════════════════════════════════

test('applicant can view their portal page', function (): void {
    $this->actingAs($this->applicantUser)->get('/ppdb/apply')->assertStatus(200);
});

test('applicant can save biodata', function (): void {
    $this->actingAs($this->applicantUser)->post('/ppdb/apply', [
        'full_name' => 'Ahmad Fauzi',
        'nisn' => '1234567890',
        'birth_place' => 'Bogor',
        'birth_date' => '2008-05-10',
        'gender' => 'male',
        'religion' => 'Islam',
        'address' => 'Jl. Merdeka No. 1',
        'phone' => '081234567890',
        'parent_name' => 'Fauzi Senior',
        'parent_phone' => '081234567891',
        'origin_school' => 'SMP N 1 Test',
        'graduation_year' => 2024,
        'major_choice_1_id' => $this->major->id,
    ])->assertRedirect();

    $this->assertDatabaseHas('ppdb_applicants', [
        'user_id' => $this->applicantUser->id,
        'full_name' => 'Ahmad Fauzi',
    ]);
});

test('applicant biodata requires full_name', function (): void {
    $this->actingAs($this->applicantUser)->post('/ppdb/apply', [
        'full_name' => '',
    ])->assertSessionHasErrors('full_name');
});

// ═══════════════════════════════════════════════════════════════════════
// Document Upload
// ═══════════════════════════════════════════════════════════════════════

test('applicant can upload a document even before saving biodata', function (): void {
    $file = UploadedFile::fake()->create('kk.pdf', 500, 'application/pdf');

    $this->actingAs($this->applicantUser)->post('/ppdb/apply/documents', [
        'type' => 'kk',
        'file' => $file,
    ])->assertRedirect();

    $applicant = PpdbApplicant::where('user_id', $this->applicantUser->id)->first();
    expect($applicant)->not->toBeNull();

    $this->assertDatabaseHas('ppdb_documents', [
        'ppdb_applicant_id' => $applicant->id,
        'type' => 'kk',
    ]);
});

test('document upload rejects invalid mime types', function (): void {
    PpdbApplicant::create([
        'user_id' => $this->applicantUser->id, 'ppdb_wave_id' => $this->wave->id, 'full_name' => 'Test',
    ]);

    $file = UploadedFile::fake()->create('virus.exe', 100, 'application/octet-stream');

    $this->actingAs($this->applicantUser)->post('/ppdb/apply/documents', [
        'type' => 'kk',
        'file' => $file,
    ])->assertSessionHasErrors('file');
});

test('document upload rejects files over 2MB', function (): void {
    PpdbApplicant::create([
        'user_id' => $this->applicantUser->id, 'ppdb_wave_id' => $this->wave->id, 'full_name' => 'Test',
    ]);

    $file = UploadedFile::fake()->create('big.pdf', 3000, 'application/pdf');

    $this->actingAs($this->applicantUser)->post('/ppdb/apply/documents', [
        'type' => 'kk',
        'file' => $file,
    ])->assertSessionHasErrors('file');
});

// ═══════════════════════════════════════════════════════════════════════
// Submit Application
// ═══════════════════════════════════════════════════════════════════════

test('applicant cannot submit without required documents', function (): void {
    $applicant = PpdbApplicant::create([
        'user_id' => $this->applicantUser->id,
        'ppdb_wave_id' => $this->wave->id,
        'full_name' => 'Ahmad',
        'birth_date' => '2008-01-01',
        'major_choice_1_id' => $this->major->id,
    ]);

    // No documents uploaded → submit should fail with validation error
    $this->actingAs($this->applicantUser)->post('/ppdb/apply/submit')
        ->assertSessionHasErrors('documents');
});

test('applicant can submit when all required documents are uploaded', function (): void {
    $applicant = PpdbApplicant::create([
        'user_id' => $this->applicantUser->id,
        'ppdb_wave_id' => $this->wave->id,
        'full_name' => 'Ahmad',
        'birth_date' => '2008-01-01',
        'major_choice_1_id' => $this->major->id,
    ]);

    foreach (['kk', 'akta', 'ijazah_skl', 'foto'] as $type) {
        PpdbDocument::create([
            'ppdb_applicant_id' => $applicant->id,
            'type' => $type,
            'file_path' => "ppdb/{$applicant->id}/{$type}.pdf",
            'original_name' => "{$type}.pdf",
            'status' => PpdbDocumentStatus::Pending,
        ]);
    }

    $this->actingAs($this->applicantUser)->post('/ppdb/apply/submit')->assertRedirect();

    $this->assertDatabaseHas('ppdb_applicants', [
        'id' => $applicant->id,
        'status' => PpdbApplicantStatus::Verified->value,
    ]);
});

// ═══════════════════════════════════════════════════════════════════════
// Admin: Verify Documents
// ═══════════════════════════════════════════════════════════════════════

test('admin can view applicant list', function (): void {
    $this->actingAs($this->admin)->get('/ppdb/admin')->assertStatus(200);
});

test('admin can view applicant detail', function (): void {
    $applicant = PpdbApplicant::create([
        'user_id' => $this->applicantUser->id, 'ppdb_wave_id' => $this->wave->id, 'full_name' => 'Ahmad',
    ]);

    $this->actingAs($this->admin)->get("/ppdb/admin/{$applicant->id}")->assertStatus(200);
});

test('admin can verify a document', function (): void {
    $applicant = PpdbApplicant::create([
        'user_id' => $this->applicantUser->id, 'ppdb_wave_id' => $this->wave->id, 'full_name' => 'Ahmad',
    ]);

    $doc = PpdbDocument::create([
        'ppdb_applicant_id' => $applicant->id,
        'type' => 'kk',
        'file_path' => 'ppdb/test/kk.pdf',
        'original_name' => 'kk.pdf',
        'status' => PpdbDocumentStatus::Pending,
    ]);

    $this->actingAs($this->admin)
        ->put("/ppdb/admin/documents/{$doc->id}/verify", ['status' => 'accepted'])
        ->assertRedirect();

    $this->assertDatabaseHas('ppdb_documents', [
        'id' => $doc->id,
        'status' => PpdbDocumentStatus::Accepted->value,
    ]);
});

test('admin can reject a document with notes', function (): void {
    $applicant = PpdbApplicant::create([
        'user_id' => $this->applicantUser->id, 'ppdb_wave_id' => $this->wave->id, 'full_name' => 'Ahmad',
    ]);

    $doc = PpdbDocument::create([
        'ppdb_applicant_id' => $applicant->id,
        'type' => 'akta', 'file_path' => 'ppdb/1/akta.jpg', 'original_name' => 'akta.jpg',
        'status' => PpdbDocumentStatus::Pending,
    ]);

    $this->actingAs($this->admin)
        ->put("/ppdb/admin/documents/{$doc->id}/verify", [
            'status' => 'rejected',
            'rejection_notes' => 'Dokumen buram, harap kirim ulang.',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('ppdb_documents', [
        'id' => $doc->id,
        'status' => PpdbDocumentStatus::Rejected->value,
        'rejection_notes' => 'Dokumen buram, harap kirim ulang.',
    ]);
});

// ═══════════════════════════════════════════════════════════════════════
// Admin: Set Result
// ═══════════════════════════════════════════════════════════════════════

test('admin can accept an applicant', function (): void {
    $applicant = PpdbApplicant::create([
        'user_id' => $this->applicantUser->id, 'ppdb_wave_id' => $this->wave->id,
        'full_name' => 'Ahmad', 'status' => PpdbApplicantStatus::Verified,
    ]);

    $this->actingAs($this->admin)
        ->put("/ppdb/admin/{$applicant->id}/result", ['status' => 'accepted'])
        ->assertRedirect();

    $this->assertDatabaseHas('ppdb_applicants', [
        'id' => $applicant->id, 'status' => PpdbApplicantStatus::Accepted->value,
    ]);
});

test('admin can reject an applicant with notes', function (): void {
    $applicant = PpdbApplicant::create([
        'user_id' => $this->applicantUser->id, 'ppdb_wave_id' => $this->wave->id,
        'full_name' => 'Ahmad', 'status' => PpdbApplicantStatus::Verified,
    ]);

    $this->actingAs($this->admin)
        ->put("/ppdb/admin/{$applicant->id}/result", [
            'status' => 'rejected', 'rejection_notes' => 'Dokumen tidak lengkap.',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('ppdb_applicants', [
        'id' => $applicant->id, 'status' => PpdbApplicantStatus::Rejected->value,
    ]);
});

// ═══════════════════════════════════════════════════════════════════════
// IN-01 / IN-02: Daftar Ulang → Konversi ke Siswa
// ═══════════════════════════════════════════════════════════════════════

test('IN-01: accepted applicant can self-register as student', function (): void {
    $applicant = PpdbApplicant::create([
        'user_id' => $this->applicantUser->id,
        'ppdb_wave_id' => $this->wave->id,
        'full_name' => 'Budi Santoso',
        'nisn' => '9876543210',
        'phone' => '0812345',
        'address' => 'Jl. Test',
        'major_choice_1_id' => $this->major->id,
        'status' => PpdbApplicantStatus::Accepted,
    ]);

    $this->actingAs($this->applicantUser)
        ->post('/ppdb/apply/register')
        ->assertRedirect('/dashboard')
        ->assertSessionHas('success');

    // Applicant status becomes re_registered
    $this->assertDatabaseHas('ppdb_applicants', [
        'id' => $applicant->id, 'status' => PpdbApplicantStatus::ReRegistered->value,
    ]);

    // Student record created with ppdb_applicant_id link
    $this->assertDatabaseHas('students', [
        'user_id' => $this->applicantUser->id,
        'ppdb_applicant_id' => $applicant->id,
    ]);

    // User role changed from applicant to student
    $this->applicantUser->refresh();
    expect($this->applicantUser->hasRole('student'))->toBeTrue();
    expect($this->applicantUser->hasRole('applicant'))->toBeFalse();

    // Converted student can still print the registration proof
    $this->actingAs($this->applicantUser)->get('/ppdb/apply/proof')->assertOk();
});

test('IN-02: self-registered student has ppdb_applicant_id populated', function (): void {
    $applicant = PpdbApplicant::create([
        'user_id' => $this->applicantUser->id,
        'ppdb_wave_id' => $this->wave->id,
        'full_name' => 'Citra Dewi',
        'major_choice_1_id' => $this->major->id,
        'status' => PpdbApplicantStatus::Accepted,
    ]);

    $this->actingAs($this->applicantUser)->post('/ppdb/apply/register');

    $student = Student::where('user_id', $this->applicantUser->id)->first();
    expect($student)->not->toBeNull();
    expect($student->ppdb_applicant_id)->toBe($applicant->id);
    expect($student->classroom_id)->toBeNull();
});

test('applicant cannot self-register when not accepted', function (): void {
    $applicant = PpdbApplicant::create([
        'user_id' => $this->applicantUser->id,
        'ppdb_wave_id' => $this->wave->id,
        'full_name' => 'Denied',
        'status' => PpdbApplicantStatus::Verified,   // not accepted
    ]);

    $this->actingAs($this->applicantUser)
        ->post('/ppdb/apply/register')
        ->assertStatus(403);

    $this->assertDatabaseMissing('students', [
        'user_id' => $this->applicantUser->id,
    ]);
    expect($applicant->fresh()->status)->toBe(PpdbApplicantStatus::Verified);
});

test('admin conversion route is removed', function (): void {
    $applicant = PpdbApplicant::create([
        'user_id' => $this->applicantUser->id,
        'ppdb_wave_id' => $this->wave->id,
        'full_name' => 'Admin Tidak Boleh',
        'major_choice_1_id' => $this->major->id,
        'status' => PpdbApplicantStatus::Accepted,
    ]);

    $this->actingAs($this->admin)
        ->post("/ppdb/admin/{$applicant->id}/register-student")
        ->assertNotFound();

    $this->assertDatabaseMissing('students', [
        'ppdb_applicant_id' => $applicant->id,
    ]);
});

test('non-admin cannot access admin ppdb routes', function (): void {
    $this->actingAs($this->applicantUser)->get('/ppdb/admin')->assertStatus(403);
});

test('non-admin cannot access ppdb waves management', function (): void {
    $this->actingAs($this->applicantUser)->get('/ppdb/waves')->assertStatus(403);
});

test('teacher cannot access ppdb applicant data or mutate waves', function (): void {
    $teacher = User::factory()->create();
    $teacher->assignRole('teacher');

    $this->actingAs($teacher)->get('/ppdb/admin')->assertForbidden();
    $this->actingAs($teacher)->get('/ppdb/waves')->assertForbidden();
    $this->actingAs($teacher)->post('/ppdb/waves', [
        'name' => 'Gelombang Tidak Sah',
        'quota_dkv' => 10,
        'quota_mplb' => 10,
        'quota_lps' => 10,
        'open_at' => now()->addDay()->toDateTimeLocalString(),
        'close_at' => now()->addMonth()->toDateTimeLocalString(),
    ])->assertForbidden();
    $this->actingAs($teacher)->put("/ppdb/waves/{$this->wave->id}", [
        'name' => 'Gelombang Diubah',
        'quota_dkv' => 10,
        'quota_mplb' => 10,
        'quota_lps' => 10,
        'open_at' => now()->subDay()->toDateTimeLocalString(),
        'close_at' => now()->addMonth()->toDateTimeLocalString(),
    ])->assertForbidden();
    $this->actingAs($teacher)->post("/ppdb/waves/{$this->wave->id}/toggle-active")->assertForbidden();
    $this->actingAs($teacher)->delete("/ppdb/waves/{$this->wave->id}")->assertForbidden();

    $this->assertDatabaseMissing('ppdb_waves', ['name' => 'Gelombang Tidak Sah']);
    $this->assertDatabaseHas('ppdb_waves', ['id' => $this->wave->id, 'name' => 'Gelombang Test', 'is_active' => true]);
});

// ═══════════════════════════════════════════════════════════════════════
// Tahap 6B: Kuota, Bukti Pendaftaran PDF, Pengumuman & Dashboard
// ═══════════════════════════════════════════════════════════════════════

test('admin cannot accept applicant when major quota is full', function (): void {
    // Set quota_dkv = 1 on wave and ensure major code is DKV (or use first major's code)
    $code = strtolower($this->major->code);
    $this->wave->update(["quota_{$code}" => 1]);

    $user1 = User::factory()->create();
    $user1->assignRole('applicant');
    PpdbApplicant::create([
        'user_id' => $user1->id,
        'ppdb_wave_id' => $this->wave->id,
        'full_name' => 'Pendaftar Pertama',
        'major_choice_1_id' => $this->major->id,
        'status' => PpdbApplicantStatus::Accepted,
    ]);

    $applicant2 = PpdbApplicant::create([
        'user_id' => $this->applicantUser->id,
        'ppdb_wave_id' => $this->wave->id,
        'full_name' => 'Pendaftar Kedua',
        'major_choice_1_id' => $this->major->id,
        'status' => PpdbApplicantStatus::Verified,
    ]);

    $this->actingAs($this->admin)
        ->put("/ppdb/admin/{$applicant2->id}/result", ['status' => 'accepted'])
        ->assertSessionHasErrors('status');
});

test('applicant can download registration proof pdf', function (): void {
    PpdbApplicant::create([
        'user_id' => $this->applicantUser->id,
        'ppdb_wave_id' => $this->wave->id,
        'full_name' => 'Ahmad Fauzi',
        'major_choice_1_id' => $this->major->id,
        'status' => PpdbApplicantStatus::Verified,
    ]);

    $response = $this->actingAs($this->applicantUser)->get('/ppdb/apply/proof');
    $response->assertStatus(200);
    $response->assertHeader('content-type', 'application/pdf');
});

test('authenticated user can view ppdb results announcement page', function (): void {
    $this->actingAs($this->applicantUser)->get('/ppdb/results')->assertStatus(200);
});

test('applicant can view dashboard with ppdb status', function (): void {
    $this->actingAs($this->applicantUser)->get('/dashboard')->assertStatus(200);
});

test('guest can view dedicated ppdb login page', function (): void {
    $this->get('/ppdb/login')->assertStatus(200);
});

test('applicant logging in via ppdb portal redirects to ppdb apply', function (): void {
    $user = User::factory()->create([
        'email' => 'ppdb-login-test@example.com',
        'password' => bcrypt('password123'),
    ]);
    $user->assignRole('applicant');

    $response = $this->post('/login', [
        'email' => 'ppdb-login-test@example.com',
        'password' => 'password123',
        'portal' => 'ppdb',
    ]);

    $response->assertRedirect('/ppdb/apply');
});

test('applicant cannot log in via pkl login portal', function (): void {
    $user = User::factory()->create([
        'email' => 'applicant-pkl-login@example.com',
        'password' => bcrypt('password123'),
    ]);
    $user->assignRole('applicant');

    $response = $this->post('/login', [
        'email' => 'applicant-pkl-login@example.com',
        'password' => 'password123',
    ]);

    $response->assertSessionHasErrors('email');
    $this->assertGuest();
});

test('self-registration assigns active student classroom and sends notification', function (): void {
    $year = AcademicYear::create([
        'name' => '2026/2027',
        'start_date' => '2026-07-01',
        'end_date' => '2027-06-30',
        'is_active' => true,
    ]);
    $classroom = Classroom::create([
        'name' => 'X DKV 1',
        'major_id' => $this->major->id,
        'academic_year_id' => $year->id,
    ]);

    $applicant = PpdbApplicant::create([
        'user_id' => $this->applicantUser->id,
        'ppdb_wave_id' => $this->wave->id,
        'full_name' => 'Calon Siswa Diterima',
        'nisn' => '0099887766',
        'major_choice_1_id' => $this->major->id,
        'status' => PpdbApplicantStatus::Accepted,
    ]);

    $this->actingAs($this->applicantUser)
        ->post('/ppdb/apply/register')
        ->assertRedirect('/dashboard');

    $applicant->refresh();
    expect($applicant->status)->toBe(PpdbApplicantStatus::ReRegistered);

    $this->assertDatabaseHas('students', [
        'user_id' => $this->applicantUser->id,
        'classroom_id' => $classroom->id,
        'major_id' => $this->major->id,
        'ppdb_applicant_id' => $applicant->id,
        'status' => 'active',
    ]);

    $this->applicantUser->refresh();
    expect($this->applicantUser->hasRole('student'))->toBeTrue();
    expect($this->applicantUser->hasRole('applicant'))->toBeFalse();
    expect($this->applicantUser->notifications()->count())->toBe(1);
});
