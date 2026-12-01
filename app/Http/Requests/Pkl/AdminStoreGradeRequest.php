<?php

declare(strict_types=1);

namespace App\Http\Requests\Pkl;

use Illuminate\Foundation\Http\FormRequest;

class AdminStoreGradeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole(['admin', 'headmaster']) ?? false;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'industry_grade' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'teacher_grade' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'industry_notes' => ['nullable', 'string', 'max:1000'],
            'teacher_notes' => ['nullable', 'string', 'max:1000'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'industry_grade' => 'Nilai Industri (60%)',
            'teacher_grade' => 'Nilai Sekolah (40%)',
            'industry_notes' => 'Catatan Industri',
            'teacher_notes' => 'Catatan Pembimbing',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'industry_grade.numeric' => 'Nilai industri harus berupa angka.',
            'industry_grade.min' => 'Nilai minimal adalah 0.',
            'industry_grade.max' => 'Nilai maksimal adalah 100.',
            'teacher_grade.numeric' => 'Nilai sekolah harus berupa angka.',
            'teacher_grade.min' => 'Nilai minimal adalah 0.',
            'teacher_grade.max' => 'Nilai maksimal adalah 100.',
        ];
    }
}
