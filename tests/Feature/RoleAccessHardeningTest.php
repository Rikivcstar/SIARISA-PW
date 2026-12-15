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

    $response->assertRedirect('/dashboard');

    $user = User::where('email', 'calon@example.com')->first();
    expect($user)->not->toBeNull();
    expect($user->hasRole('applicant'))->toBeTrue();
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
});
