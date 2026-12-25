<?php

declare(strict_types=1);

namespace App\Http\Requests\Pkl;

use App\Models\PklApplication;
use App\Models\Visit;
use Illuminate\Foundation\Http\FormRequest;

class StoreVisitRequest extends FormRequest
{
    public function authorize(): bool
    {
        $application = PklApplication::find($this->integer('pkl_application_id'));

        return $application !== null
            && ($this->user()?->can('create', [Visit::class, $application]) ?? false);
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'pkl_application_id' => ['required', 'integer', 'exists:pkl_applications,id'],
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
            'pkl_application_id.required' => 'Siswa bimbingan wajib dipilih.',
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
            'pkl_application_id' => 'Siswa Bimbingan',
            'visit_date' => 'Tanggal Kunjungan',
            'notes' => 'Catatan Hasil Kunjungan',
        ];
    }
}
