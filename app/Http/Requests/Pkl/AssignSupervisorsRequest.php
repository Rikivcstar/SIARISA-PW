<?php

declare(strict_types=1);

namespace App\Http\Requests\Pkl;

use App\Models\PklApplication;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AssignSupervisorsRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var PklApplication $application */
        $application = $this->route('application');

        return $this->user()?->can('assignSupervisors', $application) ?? false;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        /** @var PklApplication $application */
        $application = $this->route('application');

        return [
            'teacher_id' => ['required', 'integer', 'exists:teachers,id'],
            'industry_supervisor_id' => [
                'required',
                'integer',
                Rule::exists('industry_supervisors', 'id')->where('industry_id', $application->industry_id),
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'teacher_id.required' => 'Guru pembimbing wajib ditetapkan sebelum penempatan dimulai.',
            'teacher_id.exists' => 'Guru pembimbing yang dipilih tidak ditemukan.',
            'industry_supervisor_id.required' => 'Pembimbing dari mitra wajib ditetapkan sebelum penempatan dimulai.',
            'industry_supervisor_id.exists' => 'Pembimbing industri harus berasal dari mitra yang dipilih.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'teacher_id' => 'Guru Pembimbing Sekolah',
            'industry_supervisor_id' => 'Pembimbing Industri (DUDI)',
        ];
    }
}
