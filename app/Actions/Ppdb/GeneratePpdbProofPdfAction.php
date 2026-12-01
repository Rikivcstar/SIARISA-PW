<?php

declare(strict_types=1);

namespace App\Actions\Ppdb;

use App\Models\PpdbApplicant;
use App\Models\Setting;
use Barryvdh\DomPDF\Facade\Pdf;
use Barryvdh\DomPDF\PDF as DomPdfInstance;

class GeneratePpdbProofPdfAction
{
    public function execute(PpdbApplicant $applicant): DomPdfInstance
    {
        $applicant->loadMissing([
            'user',
            'wave',
            'majorChoice1',
            'majorChoice2',
            'documents',
        ]);

        $data = [
            'applicant'     => $applicant,
            'regNumber'     => 'PPDB-' . now()->format('Y') . '-' . str_pad((string) $applicant->id, 4, '0', STR_PAD_LEFT),
            'schoolName'    => Setting::getValue('school_name', 'SMK Islam Terpadu Ar-Risalah Cariu'),
            'schoolAddress' => Setting::getValue('school_address', 'Jl. Transyogi KM. 5 Cariu, Kab. Bogor, Jawa Barat'),
            'certCity'      => Setting::getValue('cert_city', 'Cariu'),
        ];

        return Pdf::loadView('pdf.ppdb_proof', $data)
            ->setPaper('a4', 'portrait')
            ->setOptions([
                'isHtml5ParserEnabled' => true,
                'defaultFont'          => 'sans-serif',
            ]);
    }
}
