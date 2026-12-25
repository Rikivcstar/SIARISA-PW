<?php

declare(strict_types=1);

namespace App\Http\Requests\Pkl;

use App\Models\Visit;
use Illuminate\Foundation\Http\FormRequest;

class UpdateVisitRequest extends FormRequest
{
    public function authorize(): bool
    {
        $visit = $this->route('visit');

        return $visit instanceof Visit
            && ($this->user()?->can('update', $visit) ?? false);
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'visit_date' => ['required', 'date'],
            'notes' => ['required', 'string', 'max:2000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'visit_date.required' => 'Tanggal kunjungan wajib diisi.',
            'visit_date.date' => 'Format tanggal kunjungan tidak valid.',
            'notes.required' => 'Catatan hasil kunjungan wajib diisi.',
            'notes.max' => 'Catatan kunjungan maksimal 2.000 karakter.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'visit_date' => 'Tanggal Kunjungan',
            'notes' => 'Catatan Hasil Kunjungan',
        ];
    }
}
