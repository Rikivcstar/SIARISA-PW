<?php

declare(strict_types=1);

namespace App\Http\Controllers\Master;

use App\Actions\Pkl\GenerateCertificatePdfAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Master\UpdateSettingsRequest;
use App\Models\Industry;
use App\Models\Major;
use App\Models\PklApplication;
use App\Models\PklGrade;
use App\Models\Setting;
use App\Models\Student;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless($request->user()?->hasRole('admin'), 403);

        $customBgPath = Setting::getValue('cert_bg_path', '');
        $hasCustomBg = $customBgPath !== '' && Storage::disk('public')->exists($customBgPath);

        $certBgUrl = $hasCustomBg
            ? Storage::disk('public')->url($customBgPath).'?v='.time()
            : asset('images/certificate-bg.png');

        return Inertia::render('master/settings/index', [
            'settings' => [
                'school_name' => Setting::getValue('school_name', 'SMK Islam Terpadu Ar-Risalah Cariu'),
                'school_short_name' => Setting::getValue('school_short_name', 'SMK IT Ar-Risalah'),
                'school_address' => Setting::getValue('school_address', 'Jl. Transyogi KM. 5 Cariu, Kab. Bogor, Jawa Barat'),
                'school_phone' => Setting::getValue('school_phone', ''),
                'school_email' => Setting::getValue('school_email', ''),
                'school_npsn' => Setting::getValue('school_npsn', ''),
                'foundation_name' => Setting::getValue('foundation_name', 'Yayasan Ar-Risalah Jakarta'),

                'headmaster_name' => Setting::getValue('headmaster_name', 'Drs. H. Mulyadi, M.Pd.'),
                'headmaster_nip' => Setting::getValue('headmaster_nip', '19700512 199803 1 004'),
                'cert_title' => Setting::getValue('cert_title', 'SERTIFIKAT'),
                'cert_subtitle' => Setting::getValue('cert_subtitle', 'Terakreditasi B • Sistem Informasi PKL (SIARISA)'),
                'cert_given_to_text' => Setting::getValue('cert_given_to_text', 'diberikan kepada:'),
                'cert_narrative_prefix' => Setting::getValue(
                    'cert_narrative_prefix',
                    'Atas penyelesaian seluruh rangkaian kegiatan Praktik Kerja Lapangan (PKL) di:'
                ),
                'cert_city' => Setting::getValue('cert_city', 'Cariu'),
                'cert_primary_color' => Setting::getValue('cert_primary_color', '#0A1F44'),
                'cert_accent_color' => Setting::getValue('cert_accent_color', '#2563EB'),

                'pkl_check_in_deadline' => Setting::getValue('pkl_check_in_deadline', '08:00'),
                'pkl_check_out_time' => Setting::getValue('pkl_check_out_time', '16:00'),
                'pkl_require_selfie' => Setting::getValue('pkl_require_selfie', '1') === '1',
                'pkl_require_gps' => Setting::getValue('pkl_require_gps', '1') === '1',
            ],
            'certBgUrl' => $certBgUrl,
            'hasCustomBg' => $hasCustomBg,
        ]);
    }

    public function update(UpdateSettingsRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $keys = [
            'school_name',
            'school_short_name',
            'school_address',
            'school_phone',
            'school_email',
            'school_npsn',
            'foundation_name',
            'headmaster_name',
            'headmaster_nip',
            'cert_title',
            'cert_subtitle',
            'cert_given_to_text',
            'cert_narrative_prefix',
            'cert_city',
            'cert_primary_color',
            'cert_accent_color',
            'pkl_check_in_deadline',
            'pkl_check_out_time',
        ];

        foreach ($keys as $key) {
            Setting::setValue($key, (string) ($validated[$key] ?? ''));
        }

        Setting::setValue('pkl_require_selfie', ! empty($validated['pkl_require_selfie']) ? '1' : '0');
        Setting::setValue('pkl_require_gps', ! empty($validated['pkl_require_gps']) ? '1' : '0');

        if ($request->hasFile('cert_bg')) {
            $oldPath = Setting::getValue('cert_bg_path', '');
            if ($oldPath !== '' && Storage::disk('public')->exists($oldPath)) {
                Storage::disk('public')->delete($oldPath);
            }

            $newPath = $request->file('cert_bg')->store('certificates', 'public');
            Setting::setValue('cert_bg_path', $newPath);
        }

        return back()->with('success', 'Pengaturan sekolah & sertifikat berhasil disimpan.');
    }

    public function resetCertificateBg(Request $request): RedirectResponse
    {
        abort_unless($request->user()?->hasRole('admin'), 403);

        $oldPath = Setting::getValue('cert_bg_path', '');
        if ($oldPath !== '' && Storage::disk('public')->exists($oldPath)) {
            Storage::disk('public')->delete($oldPath);
        }

        Setting::setValue('cert_bg_path', '');

        return back()->with('success', 'Bingkai sertifikat dikembalikan ke desain default.');
    }

    public function previewCertificate(Request $request, GenerateCertificatePdfAction $action): HttpResponse
    {
        abort_unless($request->user()?->hasRole('admin'), 403);

        $grade = PklGrade::whereNotNull('final_grade')->latest()->first();

        if (! $grade) {
            $grade = $this->makeSampleGrade();
        }

        $pdf = $action->execute($grade);

        return $pdf->stream('Preview-Sertifikat-PKL.pdf');
    }

    private function makeSampleGrade(): PklGrade
    {
        $user = new User(['name' => 'Muhammad Rizky Pratama']);
        $major = new Major(['name' => 'Desain Komunikasi Visual', 'code' => 'DKV']);
        $student = new Student(['nis' => '242510001']);
        $student->setRelation('user', $user);
        $student->setRelation('major', $major);
        $student->setRelation('classroom', null);

        $industry = new Industry([
            'name' => 'PT Telkom Indonesia (Witel Bogor)',
            'address' => 'Jl. Pajajaran No. 37, Babakan, Bogor Tengah',
            'city' => 'Bogor',
            'contact_person' => 'Ir. Hendra Wijaya',
        ]);

        $application = new PklApplication([
            'start_date' => Carbon::now()->subMonths(4),
            'end_date' => Carbon::now(),
        ]);
        $application->setRelation('student', $student);
        $application->setRelation('industry', $industry);
        $application->setRelation('supervisor', null);

        $grade = new PklGrade([
            'industry_grade' => 92.00,
            'teacher_grade' => 88.00,
            'final_grade' => 90.40,
            'predicate' => 'A',
            'certificate_number' => 'SMK-IT/PKL/'.date('Y').'/DKV/0001',
            'certificate_date' => Carbon::today(),
        ]);
        $grade->setRelation('pklApplication', $application);

        return $grade;
    }
}
