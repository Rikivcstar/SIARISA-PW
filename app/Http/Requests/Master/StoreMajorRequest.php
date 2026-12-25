<?php

declare(strict_types=1);

namespace App\Http\Requests\Master;

use App\Models\Major;
use Illuminate\Foundation\Http\FormRequest;

class StoreMajorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Major::class) ?? false;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => trim((string) $this->input('name')),
            'code' => strtoupper(trim((string) $this->input('code'))),
        ]);
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'code' => ['required', 'string', 'max:10', 'unique:majors,code'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Nama jurusan wajib diisi.',
            'name.max' => 'Nama jurusan maksimal 100 karakter.',
            'code.required' => 'Kode jurusan wajib diisi.',
            'code.max' => 'Kode jurusan maksimal 10 karakter.',
            'code.unique' => 'Kode jurusan sudah digunakan.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'name' => 'Nama Jurusan',
            'code' => 'Kode Jurusan',
        ];
    }
}
