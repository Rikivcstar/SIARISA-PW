<?php

declare(strict_types=1);

namespace App\Http\Requests\Pkl;

use App\Models\Journal;
use Illuminate\Foundation\Http\FormRequest;

class UpdateJournalRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Journal|null $journal */
        $journal = $this->route('journal');

        return $journal ? ($this->user()?->can('update', $journal) ?? false) : false;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'date' => ['nullable', 'date'],
            'activity' => [
                'required',
                'string',
                'max:10000',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    $plain = trim(preg_replace('/\s+/', ' ', html_entity_decode(strip_tags((string) $value))) ?? '');
                    if (mb_strlen($plain) < 10) {
                        $fail('Rincian kegiatan minimal 10 karakter.');
                    }
                },
            ],
            'location' => ['nullable', 'string', 'max:150'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'date.date' => 'Format tanggal tidak valid.',
            'activity.required' => 'Rincian kegiatan harian PKL wajib diisi.',
            'activity.max' => 'Rincian kegiatan maksimal 10.000 karakter.',
            'location.max' => 'Nama lokasi/divisi penugasan maksimal 150 karakter.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'date' => 'Tanggal Kegiatan',
            'activity' => 'Rincian Kegiatan',
            'location' => 'Lokasi / Divisi',
        ];
    }
}
