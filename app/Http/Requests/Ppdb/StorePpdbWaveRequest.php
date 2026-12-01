<?php

declare(strict_types=1);

namespace App\Http\Requests\Ppdb;

use Illuminate\Foundation\Http\FormRequest;

class StorePpdbWaveRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name'       => ['required', 'string', 'max:200'],
            'quota_dkv'  => ['required', 'integer', 'min:0'],
            'quota_mplb' => ['required', 'integer', 'min:0'],
            'quota_lps'  => ['required', 'integer', 'min:0'],
            'open_at'    => ['required', 'date'],
            'close_at'   => ['required', 'date', 'after:open_at'],
        ];
    }
}
