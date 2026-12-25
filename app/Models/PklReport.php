<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\PklReportStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

/**
 * @property int $id
 * @property int $pkl_application_id
 * @property string $file_path
 * @property string $original_name
 * @property int|null $file_size
 * @property PklReportStatus $status
 * @property Carbon|null $submitted_at
 * @property int|null $reviewed_by
 * @property Carbon|null $reviewed_at
 * @property string|null $review_notes
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read PklApplication $pklApplication
 * @property-read User|null $reviewer
 */
class PklReport extends Model
{
    use LogsActivity;

    protected $fillable = [
        'pkl_application_id',
        'file_path',
        'original_name',
        'file_size',
        'status',
        'submitted_at',
        'reviewed_by',
        'reviewed_at',
        'review_notes',
    ];

    protected function casts(): array
    {
        return [
            'status' => PklReportStatus::class,
            'submitted_at' => 'datetime',
            'reviewed_at' => 'datetime',
            'file_size' => 'integer',
        ];
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName('pkl_report')
            ->logOnly(['original_name', 'status', 'review_notes'])
            ->logOnlyDirty()
            ->dontLogEmptyChanges();
    }

    /**
     * @return BelongsTo<PklApplication, $this>
     */
    public function pklApplication(): BelongsTo
    {
        return $this->belongsTo(PklApplication::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
