<?php

declare(strict_types=1);

namespace App\Actions\Ppdb;

use App\Models\Major;
use App\Models\PpdbApplicant;
use App\Models\PpdbWave;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class RegisterApplicantAction
{
    /**
     * Create a new User with applicant role and a PpdbApplicant record.
     */
    public function execute(array $data, PpdbWave $wave): PpdbApplicant
    {
        return DB::transaction(function () use ($data, $wave): PpdbApplicant {
            $user = User::create([
                'name'     => $data['full_name'],
                'email'    => $data['email'],
                'password' => Hash::make($data['password']),
            ]);

            $user->assignRole('applicant');

            return PpdbApplicant::create([
                'user_id'      => $user->id,
                'ppdb_wave_id' => $wave->id,
                'full_name'    => $data['full_name'],
            ]);
        });
    }
}
