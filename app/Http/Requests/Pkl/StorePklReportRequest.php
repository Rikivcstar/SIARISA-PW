<?php

declare(strict_types=1);

namespace App\Http\Requests\Pkl;

use App\Models\PklReport;
use Illuminate\Foundation\Http\FormRequest;

class StorePklReportRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', PklReport::class) ?? false;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'file' => ['required', 'file', 'mimes:pdf', 'max:10240'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'file.required' => 'Berkas laporan akhir PKL wajib dipilih.',
            'file.file' => 'Berkas laporan akhir tidak valid.',
            'file.mimes' => 'Laporan akhir harus berupa file PDF.',
            'file.max' => 'Ukuran laporan akhir maksimal 10 MB.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'file' => 'Berkas Laporan Akhir',
        ];
    }
}
