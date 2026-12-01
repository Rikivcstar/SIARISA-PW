<?php

declare(strict_types=1);

use App\Enums\PpdbApplicantStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ppdb_applicants', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('ppdb_wave_id')->constrained('ppdb_waves')->cascadeOnDelete();

            // Biodata
            $table->string('full_name');
            $table->string('nisn', 20)->nullable();
            $table->string('birth_place', 100)->nullable();
            $table->date('birth_date')->nullable();
            $table->enum('gender', ['male', 'female'])->nullable();
            $table->string('religion', 50)->nullable();
            $table->text('address')->nullable();
            $table->string('phone', 20)->nullable();

            // Orang tua / Wali
            $table->string('parent_name')->nullable();
            $table->string('parent_phone', 20)->nullable();

            // Asal sekolah
            $table->string('origin_school')->nullable();
            $table->unsignedSmallInteger('graduation_year')->nullable();

            // Pilihan jurusan
            $table->foreignId('major_choice_1_id')->nullable()->constrained('majors')->nullOnDelete();
            $table->foreignId('major_choice_2_id')->nullable()->constrained('majors')->nullOnDelete();

            // Status
            $table->string('status')->default(PpdbApplicantStatus::Registered->value)->index();
            $table->text('rejection_notes')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('registered_at')->nullable();   // daftar ulang

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ppdb_applicants');
    }
};
