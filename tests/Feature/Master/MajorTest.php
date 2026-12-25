<?php

declare(strict_types=1);

namespace Tests\Feature\Master;

use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\Major;
use App\Models\User;
use Database\Seeders\MajorSeeder;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    $this->withoutVite();
    $this->seed(RoleAndPermissionSeeder::class);
    $this->seed(MajorSeeder::class);

    $this->admin = User::factory()->create();
    $this->admin->assignRole('admin');
});

test('guest cannot access major master data', function (): void {
    $this->get('/master/majors')->assertRedirect('/login');
});

test('admin can view majors page', function (): void {
    $this->actingAs($this->admin)->get('/master/majors')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('master/majors/index')
            ->has('majors', 3)
        );
});

test('admin can create major with normalized code', function (): void {
    $this->actingAs($this->admin)->post('/master/majors', [
        'name' => 'Bisnis Digital',
        'code' => 'bd',
    ])->assertRedirect(route('master.majors.index'))
        ->assertSessionHas('success');

    $this->assertDatabaseHas('majors', [
        'name' => 'Bisnis Digital',
        'code' => 'BD',
    ]);
});

test('major validation rejects duplicate code and empty fields', function (): void {
    $this->actingAs($this->admin)->post('/master/majors', [
        'name' => '',
        'code' => '',
    ])->assertSessionHasErrors(['name', 'code']);

    $existing = Major::firstOrFail();

    $this->actingAs($this->admin)->post('/master/majors', [
        'name' => 'Duplikat',
        'code' => strtolower($existing->code),
    ])->assertSessionHasErrors('code');

    $this->assertDatabaseCount('majors', 3);
});

test('admin can update major', function (): void {
    $major = Major::firstOrFail();

    $this->actingAs($this->admin)->put("/master/majors/{$major->id}", [
        'name' => 'Desain Komunikasi Visual Terapan',
        'code' => 'dkv',
    ])->assertRedirect(route('master.majors.index'))
        ->assertSessionHas('success');

    $this->assertDatabaseHas('majors', [
        'id' => $major->id,
        'name' => 'Desain Komunikasi Visual Terapan',
        'code' => 'DKV',
    ]);
});

test('admin can delete unused major safely', function (): void {
    $major = Major::create([
        'name' => 'Jurusan Sementara',
        'code' => 'TMP',
    ]);

    $this->actingAs($this->admin)->delete("/master/majors/{$major->id}")
        ->assertRedirect(route('master.majors.index'))
        ->assertSessionHas('success');

    $this->assertDatabaseMissing('majors', ['id' => $major->id]);
});

test('major referenced by classroom cannot be deleted', function (): void {
    $major = Major::firstOrFail();
    $year = AcademicYear::create([
        'name' => '2026/2027',
        'start_date' => '2026-07-01',
        'end_date' => '2027-06-30',
        'is_active' => true,
    ]);

    Classroom::create([
        'name' => 'X DKV 1',
        'major_id' => $major->id,
        'academic_year_id' => $year->id,
    ]);

    $this->actingAs($this->admin)->delete("/master/majors/{$major->id}")
        ->assertRedirect()
        ->assertSessionHasErrors('major');

    $this->assertDatabaseHas('majors', ['id' => $major->id]);
});

test('teacher cannot mutate majors and headmaster cannot delete majors', function (): void {
    $major = Major::firstOrFail();

    $teacher = User::factory()->create();
    $teacher->assignRole('teacher');

    $headmaster = User::factory()->create();
    $headmaster->assignRole('headmaster');

    $this->actingAs($teacher)->post('/master/majors', [
        'name' => 'Tidak Sah',
        'code' => 'NO',
    ])->assertForbidden();

    $this->actingAs($teacher)->put("/master/majors/{$major->id}", [
        'name' => 'Tidak Sah',
        'code' => 'NO',
    ])->assertForbidden();

    $this->actingAs($headmaster)->delete("/master/majors/{$major->id}")
        ->assertForbidden();

    $this->assertDatabaseHas('majors', [
        'id' => $major->id,
        'code' => $major->code,
    ]);
});
