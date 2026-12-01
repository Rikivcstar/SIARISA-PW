<?php

declare(strict_types=1);

namespace App\Http\Requests\Ppdb;

use Illuminate\Foundation\Http\FormRequest;

class AdminVerifyDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'status'          => ['required', 'in:accepted,rejected'],
            'rejection_notes' => ['nullable', 'required_if:status,rejected', 'string', 'max:500'],
        ];
    }
}
