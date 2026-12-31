<?php

declare(strict_types=1);

use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    $this->seed(RoleAndPermissionSeeder::class);
});

test('system defines exactly six application roles', function (): void {
    expect(Role::query()->pluck('name')->all())->toEqualCanonicalizing([
        'admin',
        'headmaster',
        'teacher',
        'student',
        'industry_supervisor',
        'applicant',
    ]);
});

test('public registration assigns applicant role automatically', function (): void {
    $response = $this->post('/register', [
        'name' => 'Calon Siswa Baru',
        'email' => 'calon@example.com',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
    ]);

    $response->assertRedirect(route('verification.notice'));

    $user = User::where('email', 'calon@example.com')->first();
    expect($user)->not->toBeNull();
    expect($user->hasRole('applicant'))->toBeTrue();
});

test('unverified applicant cannot access ppdb portal', function (): void {
    $user = User::factory()->unverified()->create();
    $user->assignRole('applicant');

    $this->actingAs($user)
        ->get('/ppdb/apply')
        ->assertRedirect(route('verification.notice'));
});

test('teacher and industry supervisor can access their assigned students pages', function (): void {
    $teacher = User::factory()->create();
    $teacher->assignRole('teacher');

    $industry = User::factory()->create();
    $industry->assignRole('industry_supervisor');

    $student = User::factory()->create();
    $student->assignRole('student');

    $this->actingAs($teacher)->get('/pkl/supervisor/students')->assertStatus(200);
    $this->actingAs($industry)->get('/pkl/industry/students')->assertStatus(200);
    $this->actingAs($student)->get('/pkl/supervisor/students')->assertStatus(403);
    $this->actingAs($student)->get('/pkl/industry/students')->assertStatus(403);
});

test('headmaster can access monitoring routes in read-only capacity', function (): void {
    $headmaster = User::factory()->create();
    $headmaster->assignRole('headmaster');

    $this->actingAs($headmaster)->get('/dashboard')->assertStatus(200);
    $this->actingAs($headmaster)->get('/pkl/applications')->assertStatus(200);
    $this->actingAs($headmaster)->get('/pkl/monitoring')->assertStatus(200);
    $this->actingAs($headmaster)->get('/pkl/grades')->assertStatus(200);
    $this->actingAs($headmaster)->get('/ppdb/admin')->assertStatus(200);
    $this->actingAs($headmaster)->get('/ppdb/results')->assertStatus(200);
    $this->actingAs($headmaster)->get('/ppdb/waves')->assertStatus(200);
    $this->actingAs($headmaster)->get('/pkl/supervisor/grades')->assertStatus(200);
    $this->actingAs($headmaster)->get('/pkl/industry/grades')->assertStatus(200);
});

test('non-management roles cannot access pkl reports or grade recaps', function (): void {
    foreach (['teacher', 'student', 'industry_supervisor', 'applicant'] as $role) {
        $user = User::factory()->create();
        $user->assignRole($role);

        $this->actingAs($user)->get('/pkl/monitoring')->assertForbidden();
        $this->actingAs($user)->get('/pkl/grades')->assertForbidden();
    }
});

test('grading portals are isolated to their intended roles', function (): void {
    $teacher = User::factory()->create();
    $teacher->assignRole('teacher');

    $industrySupervisor = User::factory()->create();
    $industrySupervisor->assignRole('industry_supervisor');

    $student = User::factory()->create();
    $student->assignRole('student');

    $applicant = User::factory()->create();
    $applicant->assignRole('applicant');

    $this->actingAs($teacher)->get('/pkl/supervisor/grades')->assertOk();
    $this->actingAs($teacher)->get('/pkl/industry/grades')->assertForbidden();

    $this->actingAs($industrySupervisor)->get('/pkl/industry/grades')->assertOk();
    $this->actingAs($industrySupervisor)->get('/pkl/supervisor/grades')->assertForbidden();

    $this->actingAs($student)->get('/pkl/supervisor/grades')->assertForbidden();
    $this->actingAs($student)->get('/pkl/industry/grades')->assertForbidden();
    $this->actingAs($applicant)->get('/pkl/supervisor/grades')->assertForbidden();
    $this->actingAs($applicant)->get('/pkl/industry/grades')->assertForbidden();
});
