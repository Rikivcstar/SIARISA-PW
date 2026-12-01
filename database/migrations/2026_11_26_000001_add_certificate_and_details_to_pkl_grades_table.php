<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pkl_grades', function (Blueprint $table): void {
            $table->string('predicate', 10)->nullable()->after('final_grade');
            $table->string('certificate_number', 100)->nullable()->unique()->after('predicate');
            $table->date('certificate_date')->nullable()->after('certificate_number');
            $table->text('industry_notes')->nullable()->after('certificate_date');
            $table->text('teacher_notes')->nullable()->after('industry_notes');
        });
    }

    public function down(): void
    {
        Schema::table('pkl_grades', function (Blueprint $table): void {
            $table->dropColumn([
                'predicate',
                'certificate_number',
                'certificate_date',
                'industry_notes',
                'teacher_notes',
            ]);
        });
    }
};
