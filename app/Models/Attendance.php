<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\AttendanceStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $pkl_application_id
 * @property Carbon $date
 * @property AttendanceStatus $status
 * @property string|null $check_in
 * @property string|null $check_out
 * @property string|null $note
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Attendance extends Model
{
    use HasFactory;

    protected $fillable = [
        'pkl_application_id',
        'date',
        'status',
        'check_in',
        'check_in_lat',
        'check_in_lng',
        'check_in_distance_m',
        'check_in_photo',
        'check_out',
        'check_out_lat',
        'check_out_lng',
        'check_out_distance_m',
        'check_out_photo',
        'note',
        'validation_status',
        'validated_by',
        'validated_at',
        'validation_notes',
        'ip_address',
        'user_agent',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
            'status' => AttendanceStatus::class,
            'check_in_lat' => 'float',
            'check_in_lng' => 'float',
            'check_in_distance_m' => 'integer',
            'check_out_lat' => 'float',
            'check_out_lng' => 'float',
            'check_out_distance_m' => 'integer',
            'validated_at' => 'datetime',
        ];
    }

    public function pklApplication(): BelongsTo
    {
        return $this->belongsTo(PklApplication::class);
    }

    public function validator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'validated_by');
    }
}
