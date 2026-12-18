<?php

declare(strict_types=1);

namespace App\Http\Requests\Master;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('admin') ?? false;
    }

    public function rules(): array
    {
        return [
            // Identitas Sekolah
            'school_name' => ['required', 'string', 'max:200'],
            'school_short_name' => ['required', 'string', 'max:100'],
            'school_address' => ['required', 'string', 'max:500'],
            'school_phone' => ['nullable', 'string', 'max:50'],
            'school_email' => ['nullable', 'email', 'max:150'],
            'school_npsn' => ['nullable', 'string', 'max:50'],
            'foundation_name' => ['nullable', 'string', 'max:200'],

            // Pengaturan Sertifikat PKL
            'headmaster_name' => ['required', 'string', 'max:200'],
            'headmaster_nip' => ['nullable', 'string', 'max:100'],
            'cert_title' => ['required', 'string', 'max:100'],
            'cert_subtitle' => ['nullable', 'string', 'max:255'],
            'cert_given_to_text' => ['required', 'string', 'max:120'],
            'cert_narrative_prefix' => ['required', 'string', 'max:300'],
            'cert_city' => ['required', 'string', 'max:100'],
            'cert_primary_color' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'cert_accent_color' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'cert_bg' => ['nullable', 'file', 'mimes:png,jpg,jpeg', 'max:5120'],

            // Aturan Presensi PKL
            'pkl_check_in_deadline' => ['required', 'date_format:H:i'],
            'pkl_check_out_time' => ['required', 'date_format:H:i'],
            'pkl_require_selfie' => ['nullable', 'boolean'],
            'pkl_require_gps' => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'cert_bg.mimes' => 'Bingkai sertifikat harus berformat PNG atau JPG/JPEG.',
            'cert_bg.max' => 'Ukuran gambar bingkai maksimal 5 MB.',
            'cert_primary_color.regex' => 'Warna utama harus berupa kode hex yang valid (contoh: #0A1F44).',
            'cert_accent_color.regex' => 'Warna aksen harus berupa kode hex yang valid (contoh: #2563EB).',
        ];
    }
}
