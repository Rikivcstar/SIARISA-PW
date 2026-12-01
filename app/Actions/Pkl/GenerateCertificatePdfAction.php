<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Models\PklGrade;
use App\Models\Setting;
use Barryvdh\DomPDF\Facade\Pdf;
use Barryvdh\DomPDF\PDF as DomPdfInstance;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

class GenerateCertificatePdfAction
{
    public function execute(PklGrade $grade): DomPdfInstance
    {
        if ($grade->exists) {
            $grade->loadMissing([
                'pklApplication.student.user',
                'pklApplication.student.major',
                'pklApplication.student.classroom',
                'pklApplication.industry',
                'pklApplication.supervisor.teacher.user',
                'pklApplication.supervisor.industry_supervisor.user',
            ]);

            if (empty($grade->certificate_number)) {
                $grade->certificate_date ??= Carbon::today();
                $grade->certificate_number = $grade->generateCertificateNumber();
                $grade->save();
            }
        }

        $application = $grade->pklApplication;
        $student = $application->student;

        $schoolName = Setting::getValue('school_name', 'SMK Islam Terpadu Ar-Risalah Cariu');
        $schoolShort = Setting::getValue('school_short_name', 'SMK IT Ar-Risalah');
        $schoolAddress = Setting::getValue('school_address', 'Jl. Transyogi KM. 5 Cariu, Kab. Bogor, Jawa Barat');
        $headmasterName = Setting::getValue('headmaster_name', 'Drs. H. Mulyadi, M.Pd.');
        $headmasterNip = Setting::getValue('headmaster_nip', '19700512 199803 1 004');

        // Dynamic Certificate Settings
        $certTitle = Setting::getValue('cert_title', 'SERTIFIKAT');
        $certSubtitle = Setting::getValue('cert_subtitle', 'Terakreditasi B • Sistem Informasi PKL (SIARISA)');
        $certGivenToText = Setting::getValue('cert_given_to_text', 'diberikan kepada:');
        $certNarrativePrefix = Setting::getValue(
            'cert_narrative_prefix',
            'Atas penyelesaian seluruh rangkaian kegiatan Praktik Kerja Lapangan (PKL) di:'
        );
        $certCity = Setting::getValue('cert_city', 'Cariu');
        $certPrimaryColor = Setting::getValue('cert_primary_color', '#0A1F44');
        $certAccentColor = Setting::getValue('cert_accent_color', '#2563EB');

        $bgBase64 = $this->resolveBackgroundBase64();

        $data = [
            'grade' => $grade,
            'application' => $application,
            'student' => $student,
            'schoolName' => $schoolName,
            'schoolShort' => $schoolShort,
            'schoolAddress' => $schoolAddress,
            'headmasterName' => $headmasterName,
            'headmasterNip' => $headmasterNip,
            'certTitle' => $certTitle,
            'certSubtitle' => $certSubtitle,
            'certGivenToText' => $certGivenToText,
            'certNarrativePrefix' => $certNarrativePrefix,
            'certCity' => $certCity,
            'certPrimaryColor' => $certPrimaryColor,
            'certAccentColor' => $certAccentColor,
            'bgBase64' => $bgBase64,
        ];

        return Pdf::loadView('pdf.certificate', $data)
            ->setPaper('a4', 'landscape')
            ->setOptions([
                'isHtml5ParserEnabled' => true,
                'isRemoteEnabled' => true,
                'defaultFont' => 'sans-serif',
            ]);
    }

    private function resolveBackgroundBase64(): ?string
    {
        $customPath = Setting::getValue('cert_bg_path', '');

        if ($customPath !== '' && Storage::disk('public')->exists($customPath)) {
            $bytes = Storage::disk('public')->get($customPath);
            $ext = strtolower(pathinfo($customPath, PATHINFO_EXTENSION));
            $mime = in_array($ext, ['jpg', 'jpeg'], true) ? 'image/jpeg' : 'image/png';

            return "data:{$mime};base64,".base64_encode($bytes);
        }

        $defaultPath = public_path('images/certificate-bg.png');

        return file_exists($defaultPath)
            ? 'data:image/png;base64,'.base64_encode((string) file_get_contents($defaultPath))
            : null;
    }
}
