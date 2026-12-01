<?php

declare(strict_types=1);

namespace App\Http\Requests\Ppdb;

use Illuminate\Foundation\Http\FormRequest;

class UploadDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'type' => ['required', 'in:kk,akta,ijazah_skl,foto,surat_lainnya'],
            'file' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:2048'],
        ];
    }

    public function messages(): array
    {
        return [
            'file.mimes' => 'File harus berformat PDF, JPG, atau PNG.',
            'file.max'   => 'Ukuran file maksimal 2 MB.',
        ];
    }
}
