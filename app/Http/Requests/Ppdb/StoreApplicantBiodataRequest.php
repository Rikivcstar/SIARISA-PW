<?php

declare(strict_types=1);

namespace App\Http\Requests\Ppdb;

use Illuminate\Foundation\Http\FormRequest;

class StoreApplicantBiodataRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'full_name'        => ['required', 'string', 'max:200'],
            'nisn'             => ['nullable', 'string', 'max:20'],
            'birth_place'      => ['nullable', 'string', 'max:100'],
            'birth_date'       => ['nullable', 'date'],
            'gender'           => ['nullable', 'in:male,female'],
            'religion'         => ['nullable', 'string', 'max:50'],
            'address'          => ['nullable', 'string'],
            'phone'            => ['nullable', 'string', 'max:20'],
            'parent_name'      => ['nullable', 'string', 'max:200'],
            'parent_phone'     => ['nullable', 'string', 'max:20'],
            'origin_school'    => ['nullable', 'string', 'max:200'],
            'graduation_year'  => ['nullable', 'integer', 'min:2000', 'max:2100'],
            'major_choice_1_id' => ['nullable', 'exists:majors,id'],
            'major_choice_2_id' => ['nullable', 'exists:majors,id', 'different:major_choice_1_id'],
        ];
    }

    public function messages(): array
    {
        return [
            'major_choice_2_id.different' => 'Pilihan jurusan kedua harus berbeda dari pilihan pertama.',
        ];
    }
}
