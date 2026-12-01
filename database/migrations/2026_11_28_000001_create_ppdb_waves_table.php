<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ppdb_waves', function (Blueprint $table): void {
            $table->id();
            $table->string('name');                          // e.g. "Gelombang 1 TA 2026/2027"
            $table->unsignedSmallInteger('quota_dkv')->default(0);
            $table->unsignedSmallInteger('quota_mplb')->default(0);
            $table->unsignedSmallInteger('quota_lps')->default(0);
            $table->dateTime('open_at');
            $table->dateTime('close_at');
            $table->boolean('is_active')->default(false)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ppdb_waves');
    }
};
