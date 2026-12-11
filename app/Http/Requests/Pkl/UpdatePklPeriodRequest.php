<?php

declare(strict_types=1);

namespace App\Http\Requests\Pkl;

use App\Enums\PklPeriodStatus;
use App\Models\PklPeriod;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePklPeriodRequest extends FormRequest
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
            'status' => ['required', Rule::enum(PklPeriodStatus::class)],
        ];
    }

    public function messages(): array
    {
        return ['name.required' => 'Nama periode PKL wajib diisi.'];
    }
}
