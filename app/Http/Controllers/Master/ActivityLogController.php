<?php

declare(strict_types=1);

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Activitylog\Models\Activity;

class ActivityLogController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless($request->user()?->hasAnyRole(['admin', 'headmaster']), 403);

        $search = $request->string('search')->trim()->toString();
        $event = $request->string('event')->trim()->toString();
        $logName = $request->string('log_name')->trim()->toString();

        $logs = Activity::with('causer')
            ->when($event !== '', fn ($q) => $q->where('event', $event))
            ->when($logName !== '', fn ($q) => $q->where('log_name', $logName))
            ->when($search !== '', function ($q) use ($search): void {
                $q->where(function ($sub) use ($search): void {
                    $sub->where('description', 'like', "%{$search}%")
                        ->orWhere('subject_type', 'like', "%{$search}%")
                        ->orWhereHas('causer', fn ($u) => $u->where('name', 'like', "%{$search}%"));
                });
            })
            ->latest()
            ->paginate(20)
            ->withQueryString();

        $logNames = Activity::query()->distinct()->pluck('log_name')->filter()->values();

        return Inertia::render('master/activity-logs/index', [
            'logs'     => $logs,
            'logNames' => $logNames,
            'filters'  => [
                'search'   => $search,
                'event'    => $event,
                'log_name' => $logName,
            ],
        ]);
    }
}
