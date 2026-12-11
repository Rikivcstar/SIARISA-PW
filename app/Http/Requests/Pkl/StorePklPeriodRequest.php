<?php

declare(strict_types=1);

namespace App\Http\Requests\Pkl;

use App\Models\PklPeriod;
use Illuminate\Foundation\Http\FormRequest;

class StorePklPeriodRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', PklPeriod::class) ?? false;
    }

    public function rules(): array
    {
        return [
            'academic_year_id' => ['required', 'integer', 'exists:academic_years,id', 'unique:pkl_periods,academic_year_id'],
            'name' => ['required', 'string', 'max:100'],
        ];
    }

    public function messages(): array
    {
        return [
            'academic_year_id.unique' => 'Tahun ajaran ini sudah memiliki periode PKL.',
            'name.required' => 'Nama periode PKL wajib diisi.',
        ];
    }
}
