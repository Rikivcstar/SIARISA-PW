<?php

declare(strict_types=1);

namespace App\Http\Requests\Pkl;

use App\Models\PklReport;
use Illuminate\Foundation\Http\FormRequest;

class ReviewPklReportRequest extends FormRequest
{
    public function authorize(): bool
    {
        $report = $this->route('report');

        return $report instanceof PklReport
            && ($this->user()?->can('review', $report) ?? false);
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'status' => ['required', 'in:approved,rejected'],
            'review_notes' => ['nullable', 'required_if:status,rejected', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'status.required' => 'Keputusan peninjauan laporan wajib dipilih.',
            'status.in' => 'Status peninjauan harus Disetujui atau Perlu Revisi.',
            'review_notes.required_if' => 'Catatan revisi wajib diisi jika laporan akhir ditolak.',
            'review_notes.max' => 'Catatan peninjauan maksimal 1.000 karakter.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'status' => 'Status Peninjauan',
            'review_notes' => 'Catatan Peninjauan',
        ];
    }
}
