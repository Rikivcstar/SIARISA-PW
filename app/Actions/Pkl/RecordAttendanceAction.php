<?php

declare(strict_types=1);

namespace App\Actions\Pkl;

use App\Enums\AttendanceStatus;
use App\Models\Attendance;
use App\Models\PklApplication;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class RecordAttendanceAction
{
    /**
     * @param array{
     *     date: string,
     *     status?: AttendanceStatus|string,
     *     check_in?: string|null,
     *     check_out?: string|null,
     *     note?: string|null,
     *     latitude?: float|string|null,
     *     longitude?: float|string|null,
     *     photo?: UploadedFile|null,
     *     ip_address?: string|null,
     *     user_agent?: string|null,
     * } $data
     */
    public function execute(int $pklApplicationId, array $data): Attendance
    {
        $application = PklApplication::with('industry')->find($pklApplicationId);

        if (! $application) {
            throw ValidationException::withMessages([
                'pkl_application_id' => 'Data pengajuan PKL tidak ditemukan.',
            ]);
        }

        $date = Carbon::parse($data['date'])->toDateString();

        $attendance = Attendance::where('pkl_application_id', $pklApplicationId)
            ->whereDate('date', $date)
            ->first();

        $status = $data['status'] ?? ($attendance?->status ?? AttendanceStatus::Present);
        if (is_string($status)) {
            $status = AttendanceStatus::from($status);
        }

        $lat = isset($data['latitude']) && $data['latitude'] !== '' ? (float) $data['latitude'] : null;
        $lng = isset($data['longitude']) && $data['longitude'] !== '' ? (float) $data['longitude'] : null;
        $distanceMeters = null;

        // Enforce Geofencing when industry has coordinates and student is marking Present
        $industry = $application->industry;
        if ($status === AttendanceStatus::Present && $industry && $industry->hasGeofence()) {
            if ($lat === null || $lng === null) {
                throw ValidationException::withMessages([
                    'location' => "Lokasi GPS wajib diaktifkan untuk presensi di {$industry->name}.",
                ]);
            }

            $distanceMeters = $this->calculateDistanceMeters(
                (float) $industry->latitude,
                (float) $industry->longitude,
                $lat,
                $lng,
            );
            $maxRadius = $industry->radius_meters > 0 ? $industry->radius_meters : 150;

            if ($distanceMeters > $maxRadius) {
                throw ValidationException::withMessages([
                    'location' => "Anda berada di luar radius lokasi {$industry->name} ({$distanceMeters} m dari batas {$maxRadius} m).",
                ]);
            }
        }

        $photoPath = null;
        if (isset($data['photo']) && $data['photo'] instanceof UploadedFile) {
            $photoPath = $data['photo']->store("attendances/{$pklApplicationId}", 'local');
        }

        if ($attendance) {
            $updateData = [];

            if (isset($data['status'])) {
                $updateData['status'] = $status;
            }

            if (array_key_exists('check_out', $data) && $data['check_out'] !== null) {
                $updateData['check_out'] = $data['check_out'];
                if ($lat !== null && $lng !== null) {
                    $updateData['check_out_lat'] = $lat;
                    $updateData['check_out_lng'] = $lng;
                    $updateData['check_out_distance_m'] = $distanceMeters;
                }
                if ($photoPath !== null) {
                    $updateData['check_out_photo'] = $photoPath;
                }
            }

            if (array_key_exists('check_in', $data) && $data['check_in'] !== null) {
                $updateData['check_in'] = $data['check_in'];
            }

            if (array_key_exists('note', $data)) {
                $updateData['note'] = $data['note'];
            }

            if (! empty($data['ip_address'])) {
                $updateData['ip_address'] = $data['ip_address'];
            }

            if (! empty($data['user_agent'])) {
                $updateData['user_agent'] = Str::limit($data['user_agent'], 255, '');
            }

            $attendance->update($updateData);

            return $attendance->fresh();
        }

        return Attendance::create([
            'pkl_application_id' => $pklApplicationId,
            'date'               => $date,
            'status'             => $status,
            'check_in'           => $data['check_in'] ?? Carbon::now()->format('H:i'),
            'check_in_lat'       => $lat,
            'check_in_lng'       => $lng,
            'check_in_distance_m' => $distanceMeters,
            'check_in_photo'     => $photoPath,
            'check_out'          => $data['check_out'] ?? null,
            'note'               => $data['note'] ?? null,
            'validation_status'  => 'pending',
            'ip_address'         => $data['ip_address'] ?? null,
            'user_agent'         => isset($data['user_agent']) ? Str::limit($data['user_agent'], 255, '') : null,
        ]);
    }

    /**
     * Haversine distance in meters between two WGS84 coordinates.
     */
    public function calculateDistanceMeters(float $lat1, float $lng1, float $lat2, float $lng2): int
    {
        $earthRadius = 6371000;
        $dLat = deg2rad($lat2 - $lat1);
        $dLng = deg2rad($lng2 - $lng1);

        $a = sin($dLat / 2) * sin($dLat / 2)
            + cos(deg2rad($lat1)) * cos(deg2rad($lat2))
            * sin($dLng / 2) * sin($dLng / 2);

        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));

        return (int) round($earthRadius * $c);
    }
}
