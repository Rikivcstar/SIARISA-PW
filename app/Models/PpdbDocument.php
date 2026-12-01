<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\PpdbDocumentStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PpdbDocument extends Model
{
    protected $fillable = [
        'ppdb_applicant_id',
        'type',
        'file_path',
        'original_name',
        'mime_type',
        'size_kb',
        'status',
        'rejection_notes',
        'verified_at',
        'verified_by',
    ];

    protected $casts = [
        'status'      => PpdbDocumentStatus::class,
        'verified_at' => 'datetime',
    ];

    public function applicant(): BelongsTo
    {
        return $this->belongsTo(PpdbApplicant::class, 'ppdb_applicant_id');
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function typeLabel(): string
    {
        return match ($this->type) {
            'kk'           => 'Kartu Keluarga (KK)',
            'akta'         => 'Akta Kelahiran',
            'ijazah_skl'   => 'Ijazah / SKL',
            'foto'         => 'Pas Foto',
            'surat_lainnya' => 'Surat Lainnya',
            default        => ucfirst($this->type),
        };
    }
}
