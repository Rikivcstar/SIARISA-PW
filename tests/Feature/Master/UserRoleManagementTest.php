<?php

declare(strict_types=1);

use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    $this->withoutVite();
    $this->seed(RoleAndPermissionSeeder::class);
});

test('only admin can access account role management', function (): void {
    $student = User::factory()->create();
    $student->assignRole('student');

    $this->actingAs($student)->get('/master/users')->assertForbidden();
    $this->actingAs($student)->put('/master/users/'.$student->id.'/roles', ['roles' => ['headmaster']])->assertForbidden();
});

test('admin can list users and replace an account role', function (): void {
    $admin = User::factory()->create();
    $admin->assignRole('admin');
    $target = User::factory()->create();
    $target->assignRole('teacher');

    $this->actingAs($admin)->get('/master/users')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('master/users/index')
            ->has('users.data', 2)
            ->has('roles', 6));

    $this->actingAs($admin)->put('/master/users/'.$target->id.'/roles', ['roles' => ['headmaster']])
        ->assertRedirect('/master/users');

    expect($target->fresh()->getRoleNames()->all())->toBe(['headmaster']);
});

test('admin cannot change the role on their own account', function (): void {
    $admin = User::factory()->create();
    $admin->assignRole('admin');

    $this->actingAs($admin)->put('/master/users/'.$admin->id.'/roles', ['roles' => ['headmaster']])
        ->assertSessionHasErrors('roles');

    expect($admin->fresh()->hasRole('admin'))->toBeTrue();
});

test('admin can remove another admin role while retaining one admin account', function (): void {
    $admin = User::factory()->create();
    $admin->assignRole('admin');
    $target = User::factory()->create();
    $target->assignRole('admin');

    $this->actingAs($admin)->put('/master/users/'.$target->id.'/roles', ['roles' => ['headmaster']])
        ->assertRedirect('/master/users');

    expect($admin->fresh()->hasRole('admin'))->toBeTrue()
        ->and($target->fresh()->hasRole('admin'))->toBeFalse();
});
