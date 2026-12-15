<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pkl_stage_quotas', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('pkl_period_stage_id')->constrained()->cascadeOnDelete();
            $table->foreignId('industry_id')->constrained()->restrictOnDelete();
            $table->foreignId('major_id')->constrained()->restrictOnDelete();
            $table->unsignedSmallInteger('quota');
            $table->timestamps();
            $table->unique(['pkl_period_stage_id', 'industry_id', 'major_id'], 'pkl_stage_quota_unique');
        });

        Schema::create('pkl_placement_approvals', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('pkl_application_id')->constrained()->cascadeOnDelete();
            $table->string('stage', 40);
            $table->string('decision', 20);
            $table->text('note')->nullable();
            $table->foreignId('approver_id')->constrained('users')->restrictOnDelete();
            $table->timestamp('decided_at');
            $table->timestamps();
            $table->unique(['pkl_application_id', 'stage']);
        });

        Schema::table('pkl_applications', function (Blueprint $table): void {
            $table->string('placement_stage', 40)->nullable()->after('status');
            $table->string('source', 20)->default('student')->after('placement_stage');
            $table->foreignId('school_proposed_by')->nullable()->after('source')->constrained('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('pkl_applications', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('school_proposed_by');
            $table->dropColumn(['placement_stage', 'source']);
        });

        Schema::dropIfExists('pkl_placement_approvals');
        Schema::dropIfExists('pkl_stage_quotas');
    }
};
