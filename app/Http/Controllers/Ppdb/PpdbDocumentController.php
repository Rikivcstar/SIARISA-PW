<?php

declare(strict_types=1);

namespace App\Http\Controllers\Ppdb;

use App\Enums\PpdbApplicantStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Ppdb\UploadDocumentRequest;
use App\Models\PpdbApplicant;
use App\Models\PpdbDocument;
use App\Models\PpdbWave;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;

class PpdbDocumentController extends Controller
{
    public function store(UploadDocumentRequest $request): RedirectResponse
    {
        $user      = $request->user();
        $applicant = PpdbApplicant::where('user_id', $user->id)->first();

        if (! $applicant) {
            $activeWave = PpdbWave::where('is_active', true)->firstOrFail();
            $applicant = PpdbApplicant::create([
                'user_id'      => $user->id,
                'ppdb_wave_id' => $activeWave->id,
                'full_name'    => $user->name,
                'status'       => PpdbApplicantStatus::Registered,
            ]);
        }

        Gate::authorize('update', $applicant);

        $file  = $request->file('file');
        $path  = $file->store("ppdb/{$applicant->id}", 'local');

        // Replace existing document of same type
        $existing = $applicant->documents()->where('type', $request->type)->first();
        if ($existing) {
            Storage::disk('local')->delete($existing->file_path);
            $existing->delete();
        }

        PpdbDocument::create([
            'ppdb_applicant_id' => $applicant->id,
            'type'              => $request->type,
            'file_path'         => $path,
            'original_name'     => $file->getClientOriginalName(),
            'mime_type'         => $file->getMimeType(),
            'size_kb'           => (int) round($file->getSize() / 1024),
        ]);

        return back()->with('success', 'Dokumen berhasil diunggah.');
    }

    public function destroy(Request $request, PpdbDocument $document): RedirectResponse
    {
        $applicant = $document->applicant;
        Gate::authorize('update', $applicant);

        Storage::disk('local')->delete($document->file_path);
        $document->delete();

        return back()->with('success', 'Dokumen berhasil dihapus.');
    }

    /**
     * Stream a private document for download (admin or owner only).
     */
    public function download(Request $request, PpdbDocument $document)
    {
        $applicant = $document->applicant;
        $user      = $request->user();

        if (! $user->hasAnyRole(['admin', 'headmaster']) && $applicant->user_id !== $user->id) {
            abort(403);
        }

        return Storage::disk('local')->download($document->file_path, $document->original_name);
    }
}
