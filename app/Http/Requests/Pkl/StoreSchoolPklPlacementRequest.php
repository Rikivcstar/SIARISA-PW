<?php

declare(strict_types=1);

namespace App\Http\Requests\Pkl;

use Illuminate\Foundation\Http\FormRequest;

class StoreSchoolPklPlacementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('admin') ?? false;
    }

    /** @return array<string, array<int, string>> */
    public function rules(): array
    {
        return [
            'student_id' => ['required', 'integer', 'exists:students,id'],
            'industry_id' => ['required', 'integer', 'exists:industries,id'],
            'pkl_period_stage_id' => ['required', 'integer', 'exists:pkl_period_stages,id'],
        ];
    }
}
