<?php

declare(strict_types=1);

namespace App\Actions\Ppdb;

use App\Enums\PpdbDocumentStatus;
use App\Models\PpdbDocument;
use App\Models\User;

class VerifyDocumentAction
{
    /**
     * Admin verifies or rejects an individual document.
     *
     * @param  string  $status  'accepted' | 'rejected'
     */
    public function execute(PpdbDocument $document, string $status, ?string $rejectionNotes, User $verifier): PpdbDocument
    {
        $document->update([
            'status'          => PpdbDocumentStatus::from($status),
            'rejection_notes' => $status === 'rejected' ? $rejectionNotes : null,
            'verified_at'     => now(),
            'verified_by'     => $verifier->id,
        ]);

        return $document->refresh();
    }
}
