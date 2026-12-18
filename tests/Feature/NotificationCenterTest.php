<?php

declare(strict_types=1);

use App\Models\User;
use App\Notifications\SiarisaDatabaseNotification;
use Database\Seeders\RoleAndPermissionSeeder;

uses(\Illuminate\Foundation\Testing\RefreshDatabase::class);

beforeEach(function (): void {
    $this->seed(RoleAndPermissionSeeder::class);

    $this->user = User::factory()->create();
    $this->user->assignRole('student');
});

test('authenticated user can fetch, mark read, and mark all notifications read', function (): void {
    $this->user->notify(new SiarisaDatabaseNotification(
        title: 'Jurnal Disetujui',
        message: 'Jurnal PKL Anda telah divalidasi.',
        url: '/pkl/journal',
        category: 'pkl',
        tone: 'success',
    ));

    $this->user->notify(new SiarisaDatabaseNotification(
        title: 'Presensi Disetujui',
        message: 'Presensi hari ini disetujui.',
        url: '/pkl/attendance',
        category: 'pkl',
        tone: 'info',
    ));

    $res = $this->actingAs($this->user)->getJson('/notifications');
    $res->assertStatus(200)
        ->assertJsonPath('unread_count', 2)
        ->assertJsonCount(2, 'notifications');

    $firstId = $res->json('notifications.0.id');

    $this->actingAs($this->user)
        ->postJson("/notifications/{$firstId}/read")
        ->assertStatus(200)
        ->assertJsonPath('unread_count', 1);

    $this->actingAs($this->user)
        ->postJson('/notifications/read-all')
        ->assertStatus(200)
        ->assertJsonPath('unread_count', 0);
});

test('guest cannot access notifications endpoint', function (): void {
    $this->getJson('/notifications')->assertStatus(401);
});
