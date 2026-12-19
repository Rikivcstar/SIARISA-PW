<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Enums\PklApplicationStatus;
use App\Enums\PklPlacementStage;
use App\Models\PklApplication;
use App\Models\PklPlacementApproval;
use App\Models\User;
use App\Notifications\SiarisaDatabaseNotification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\ValidationException;

class ApprovePklPlacementStageAction
{
    public function execute(PklApplication $application, User $approver, string $decision, ?string $note): PklApplication
    {
        return DB::transaction(function () use ($application, $approver, $decision, $note): PklApplication {
            $locked = PklApplication::query()->lockForUpdate()->findOrFail($application->id);
            $stage = $locked->placement_stage;

            if ($stage !== PklPlacementStage::PendingHeadmaster) {
                throw ValidationException::withMessages(['approval' => 'Usulan ini tidak sedang menunggu persetujuan kepala sekolah.']);
            }

            if (! $approver->hasRole('headmaster')) {
                abort(403, 'Role Anda tidak berwenang menyetujui tahap ini.');
            }

            if ($locked->status !== PklApplicationStatus::Submitted) {
                throw ValidationException::withMessages(['approval' => 'Status usulan sudah berubah dan tidak dapat diproses.']);
            }

            $approval = PklPlacementApproval::query()->create([
                'pkl_application_id' => $locked->id,
                'stage' => $stage->value,
                'decision' => $decision,
                'note' => $note,
                'approver_id' => $approver->id,
                'decided_at' => now(),
            ]);
            activity('pkl_placement_approval')
                ->causedBy($approver)
                ->performedOn($locked)
                ->withProperties([
                    'stage' => $stage->value,
                    'decision' => $decision,
                    'note' => $note,
                    'approval_id' => $approval->id,
                ])
                ->log('Persetujuan penempatan PKL diproses');

            if ($decision === 'rejected') {
                $locked->update([
                    'status' => PklApplicationStatus::Rejected,
                    'placement_stage' => PklPlacementStage::Rejected,
                    'rejection_reason' => $note,
                ]);

                $locked->loadMissing('student.user', 'industry');
                $locked->student?->user?->notify(new SiarisaDatabaseNotification(
                    title: 'Penempatan PKL Ditolak',
                    message: "Penempatan PKL Anda di {$locked->industry?->name} ditolak Kepala Sekolah.".($note ? " Catatan: {$note}" : ''),
                    url: '/pkl/applications',
                    category: 'pkl',
                    tone: 'danger',
                ));

                return $locked->refresh();
            }

            $payload = [
                'placement_stage' => PklPlacementStage::Approved,
                'status' => PklApplicationStatus::Approved,
                'rejection_reason' => null,
            ];

            if ($periodStage = $locked->periodStage()->first()) {
                $payload['start_date'] = $periodStage->starts_on->toDateString();
                $payload['end_date'] = $periodStage->ends_on->toDateString();
            }

            $locked->update($payload);

            $locked->loadMissing('student.user', 'industry');
            $locked->student?->user?->notify(new SiarisaDatabaseNotification(
                title: 'Penempatan PKL Disetujui',
                message: "Selamat! Penempatan PKL Anda di {$locked->industry?->name} telah disetujui.",
                url: '/pkl/applications',
                category: 'pkl',
                tone: 'success',
            ));

            $admins = User::role('admin')->get();
            if ($admins->isNotEmpty()) {
                Notification::send($admins, new SiarisaDatabaseNotification(
                    title: 'Penempatan PKL Disetujui Kepsek',
                    message: "Penempatan {$locked->student?->user?->name} di {$locked->industry?->name} telah disetujui. Silakan tetapkan pembimbing.",
                    url: '/pkl/applications',
                    category: 'pkl',
                    tone: 'success',
                ));
            }

            return $locked->refresh();
        });
    }
}
