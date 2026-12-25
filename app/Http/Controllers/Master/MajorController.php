<?php

declare(strict_types=1);

namespace App\Http\Controllers\Master;

use App\Actions\Master\CreateMajorAction;
use App\Actions\Master\DeleteMajorAction;
use App\Actions\Master\UpdateMajorAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Master\StoreMajorRequest;
use App\Http\Requests\Master\UpdateMajorRequest;
use App\Models\Major;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class MajorController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Major::class);

        $majors = Major::query()
            ->withCount(['classrooms', 'students', 'stageQuotas'])
            ->orderBy('code')
            ->get();

        return Inertia::render('master/majors/index', [
            'majors' => $majors,
        ]);
    }

    public function store(StoreMajorRequest $request, CreateMajorAction $action): RedirectResponse
    {
        /** @var array{name: string, code: string} $data */
        $data = $request->validated();
        $action->execute($data);

        return redirect()->route('master.majors.index')
            ->with('success', 'Data jurusan berhasil ditambahkan.');
    }

    public function update(
        UpdateMajorRequest $request,
        Major $major,
        UpdateMajorAction $action,
    ): RedirectResponse {
        /** @var array{name: string, code: string} $data */
        $data = $request->validated();
        $action->execute($major, $data);

        return redirect()->route('master.majors.index')
            ->with('success', "Data jurusan {$major->code} berhasil diperbarui.");
    }

    public function destroy(Major $major, DeleteMajorAction $action): RedirectResponse
    {
        Gate::authorize('delete', $major);

        $code = $major->code;
        $action->execute($major);

        return redirect()->route('master.majors.index')
            ->with('success', "Data jurusan {$code} berhasil dihapus.");
    }
}
