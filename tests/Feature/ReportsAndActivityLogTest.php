<?php

declare(strict_types=1);

use App\Models\Setting;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;

uses(\Illuminate\Foundation\Testing\RefreshDatabase::class);

beforeEach(function (): void {
    $this->seed(RoleAndPermissionSeeder::class);

    $this->admin = User::factory()->create();
    $this->admin->assignRole('admin');

    $this->headmaster = User::factory()->create();
    $this->headmaster->assignRole('headmaster');

    $this->student = User::factory()->create();
    $this->student->assignRole('student');
});

test('admin and headmaster can export pkl grades excel and pdf', function (): void {
    $this->actingAs($this->admin)
        ->get('/pkl/grades/export/excel')
        ->assertStatus(200);

    $this->actingAs($this->headmaster)
        ->get('/pkl/grades/export/pdf')
        ->assertStatus(200)
        ->assertHeader('content-type', 'application/pdf');
});

test('admin and headmaster can export pkl monitoring and ppdb applicants excel', function (): void {
    $this->actingAs($this->admin)
        ->get('/pkl/monitoring/export/excel')
        ->assertStatus(200);

    $this->actingAs($this->headmaster)
        ->get('/ppdb/admin/export/excel')
        ->assertStatus(200);
});

test('non-privileged roles cannot export reports', function (): void {
    $this->actingAs($this->student)->get('/pkl/grades/export/excel')->assertStatus(403);
    $this->actingAs($this->student)->get('/pkl/grades/export/pdf')->assertStatus(403);
    $this->actingAs($this->student)->get('/pkl/monitoring/export/excel')->assertStatus(403);
    $this->actingAs($this->student)->get('/ppdb/admin/export/excel')->assertStatus(403);
});

test('admin and headmaster can view activity logs and setting updates are logged', function (): void {
    $this->actingAs($this->admin);
    Setting::setValue('school_name', 'SMK IT Ar-Risalah Test');

    $this->assertDatabaseHas('activity_log', [
        'log_name' => 'setting',
        'event'    => 'created',
    ]);

    $this->actingAs($this->admin)->get('/master/activity-logs')->assertStatus(200);
    $this->actingAs($this->headmaster)->get('/master/activity-logs')->assertStatus(200);
    $this->actingAs($this->student)->get('/master/activity-logs')->assertStatus(403);
});
