<?php

declare(strict_types=1);

namespace App\Http\Requests\Pkl;

use App\Models\PklPeriod;
use Illuminate\Foundation\Http\FormRequest;

class UpdatePklPeriodStageRequest extends FormRequest
{
    public function authorize(): bool
    {
        $period = $this->route('pklPeriod');

        return $period instanceof PklPeriod && ($this->user()?->can('update', $period) ?? false);
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'starts_on' => ['required', 'date'],
            'ends_on' => ['required', 'date', 'after:starts_on'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama gelombang wajib diisi.',
            'ends_on.after' => 'Tanggal selesai harus setelah tanggal mulai.',
        ];
    }
}
