<?php

declare(strict_types=1);

namespace App\Http\Requests\Pkl;

use App\Models\PklApplication;
use Illuminate\Foundation\Http\FormRequest;

class ApprovePklPlacementStageRequest extends FormRequest
{
    public function authorize(): bool
    {
        $application = $this->route('application');

        return $application instanceof PklApplication
            && ($this->user()?->can('approvePlacementStage', $application) ?? false);
    }

    /** @return array<string, array<int, string>> */
    public function rules(): array
    {
        return [
            'decision' => ['required', 'in:approved,rejected'],
            'note' => ['nullable', 'required_if:decision,rejected', 'string', 'max:1000'],
        ];
    }
}
