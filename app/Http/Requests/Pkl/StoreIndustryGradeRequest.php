<?php

declare(strict_types=1);

namespace App\Http\Requests\Pkl;

use Illuminate\Foundation\Http\FormRequest;

class StoreIndustryGradeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('gradeByIndustry', $this->route('application')) ?? false;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'grade' => ['required', 'numeric', 'min:0', 'max:100'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'grade' => 'Nilai Pembimbing Lapangan (Industri)',
            'notes' => 'Catatan Evaluasi Industri',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'grade.required' => 'Nilai evaluasi industri wajib diisi.',
            'grade.numeric' => 'Nilai harus berupa angka yang valid.',
            'grade.min' => 'Nilai minimal adalah 0.',
            'grade.max' => 'Nilai maksimal adalah 100.',
            'notes.max' => 'Catatan evaluasi maksimal 1000 karakter.',
        ];
    }
}
