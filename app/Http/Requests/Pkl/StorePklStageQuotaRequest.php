<?php

declare(strict_types=1);

namespace App\Http\Requests\Pkl;

use App\Models\PklPeriod;
use Illuminate\Foundation\Http\FormRequest;

class StorePklStageQuotaRequest extends FormRequest
{
    public function authorize(): bool
    {
        $period = $this->route('pklPeriod');

        return $period instanceof PklPeriod && ($this->user()?->can('update', $period) ?? false);
    }

    /** @return array<string, array<int, string>> */
    public function rules(): array
    {
        return [
            'industry_id' => ['required', 'integer', 'exists:industries,id'],
            'major_id' => ['required', 'integer', 'exists:majors,id'],
            'quota' => ['required', 'integer', 'min:0', 'max:1000'],
        ];
    }
}
