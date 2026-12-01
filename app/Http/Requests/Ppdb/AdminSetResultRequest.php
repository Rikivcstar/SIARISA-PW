<?php

declare(strict_types=1);

namespace App\Http\Requests\Ppdb;

use Illuminate\Foundation\Http\FormRequest;

class AdminSetResultRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'status'          => ['required', 'in:accepted,rejected,revision_needed'],
            'rejection_notes' => ['nullable', 'required_if:status,rejected', 'required_if:status,revision_needed', 'string', 'max:1000'],
        ];
    }
}
