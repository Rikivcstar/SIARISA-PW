<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

/**
 * @property int $id
 * @property int $pkl_application_id
 * @property int $teacher_id
 * @property Carbon $visit_date
 * @property string $notes
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read PklApplication $pklApplication
 * @property-read Teacher|null $teacher
 */
class Visit extends Model
{
    use LogsActivity;

    protected $fillable = [
        'pkl_application_id',
        'teacher_id',
        'visit_date',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'visit_date' => 'date',
        ];
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName('pkl_visit')
            ->logOnly(['visit_date', 'notes'])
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
     * @return BelongsTo<Teacher, $this>
     */
    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class);
    }
}
