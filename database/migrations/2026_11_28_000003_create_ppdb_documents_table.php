<?php

declare(strict_types=1);

use App\Enums\PpdbDocumentStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ppdb_documents', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('ppdb_applicant_id')->constrained('ppdb_applicants')->cascadeOnDelete();
            $table->enum('type', ['kk', 'akta', 'ijazah_skl', 'foto', 'surat_lainnya']);
            $table->string('file_path');
            $table->string('original_name');
            $table->string('mime_type', 50)->nullable();
            $table->unsignedInteger('size_kb')->nullable();
            $table->string('status')->default(PpdbDocumentStatus::Pending->value)->index();
            $table->text('rejection_notes')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ppdb_documents');
    }
};
