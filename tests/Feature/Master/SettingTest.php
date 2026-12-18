<?php

declare(strict_types=1);

use App\Models\Setting;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(\Illuminate\Foundation\Testing\RefreshDatabase::class);

beforeEach(function (): void {
    $this->seed(RoleAndPermissionSeeder::class);
    Storage::fake('public');

    $this->admin = User::factory()->create();
    $this->admin->assignRole('admin');

    $this->studentUser = User::factory()->create();
    $this->studentUser->assignRole('student');
});

test('non-admin cannot access master settings', function (): void {
    $this->actingAs($this->studentUser)->get('/master/settings')->assertStatus(403);
});

test('admin can update dynamic certificate and school settings', function (): void {
    $this->actingAs($this->admin)->post('/master/settings', [
        'school_name' => 'SMK Ar-Risalah Baru',
        'school_short_name' => 'SMK Ar-Risalah',
        'school_address' => 'Jl. Baru No. 10',
        'headmaster_name' => 'Dr. Ahmad, M.Pd.',
        'headmaster_nip' => '19800101 200501 1 001',
        'cert_title' => 'PIAGAM PENGHARGAAN',
        'cert_subtitle' => 'Terakreditasi A',
        'cert_given_to_text' => 'Diberikan dengan bangga kepada:',
        'cert_narrative_prefix' => 'Telah menuntaskan PKL pada:',
        'cert_city' => 'Bogor',
        'cert_primary_color' => '#112233',
        'cert_accent_color' => '#336699',
        'pkl_check_in_deadline' => '07:45',
        'pkl_check_out_time' => '16:30',
        'pkl_require_selfie' => true,
        'pkl_require_gps' => true,
    ])->assertRedirect();

    expect(Setting::getValue('cert_title'))->toBe('PIAGAM PENGHARGAAN');
    expect(Setting::getValue('cert_city'))->toBe('Bogor');
    expect(Setting::getValue('headmaster_name'))->toBe('Dr. Ahmad, M.Pd.');
    expect(Setting::getValue('cert_primary_color'))->toBe('#112233');
    expect(Setting::getValue('pkl_check_in_deadline'))->toBe('07:45');
    expect(Setting::getValue('pkl_check_out_time'))->toBe('16:30');
});

test('admin can upload and reset custom certificate background frame', function (): void {
    $file = UploadedFile::fake()->image('frame.png', 1200, 850);

    $this->actingAs($this->admin)->post('/master/settings', [
        'school_name' => 'SMK Ar-Risalah',
        'school_short_name' => 'SMK IT',
        'school_address' => 'Cariu',
        'headmaster_name' => 'Kepala Sekolah',
        'cert_title' => 'SERTIFIKAT',
        'cert_given_to_text' => 'diberikan kepada:',
        'cert_narrative_prefix' => 'Atas penyelesaian PKL di:',
        'cert_city' => 'Cariu',
        'cert_primary_color' => '#0A1F44',
        'cert_accent_color' => '#2563EB',
        'pkl_check_in_deadline' => '08:00',
        'pkl_check_out_time' => '16:00',
        'cert_bg' => $file,
    ])->assertRedirect();

    $storedPath = Setting::getValue('cert_bg_path');
    expect($storedPath)->not->toBe('');
    Storage::disk('public')->assertExists($storedPath);

    $this->actingAs($this->admin)->delete('/master/settings/certificate-bg')->assertRedirect();

    expect(Setting::getValue('cert_bg_path'))->toBe('');
    Storage::disk('public')->assertMissing($storedPath);
});

test('admin can preview certificate pdf', function (): void {
    $response = $this->actingAs($this->admin)->get('/master/settings/certificate-preview');
    $response->assertStatus(200);
    $response->assertHeader('content-type', 'application/pdf');
});
