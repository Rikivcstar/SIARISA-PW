<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('pkl_applications', function (Blueprint $table): void {
            $table->foreignId('pkl_period_stage_id')
                ->nullable()
                ->after('academic_year_id')
                ->constrained('pkl_period_stages')
                ->restrictOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pkl_applications', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('pkl_period_stage_id');
        });
    }
};
