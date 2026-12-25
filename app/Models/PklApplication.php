<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\PklApplicationStatus;
use App\Enums\PklPlacementStage;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

/**
 * @property int $id
 * @property int $student_id
 * @property int $industry_id
 * @property int $academic_year_id
 * @property PklApplicationStatus $status
 * @property PklPlacementStage|null $placement_stage
 * @property string $source
 * @property Carbon|null $start_date
 * @property Carbon|null $end_date
 * @property string|null $rejection_reason
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Student $student
 * @property-read PklSupervisor|null $supervisor
 * @property-read PklReport|null $report
 * @property-read Collection<int, Visit> $visits
 */
class PklApplication extends Model
{
    /** @use HasFactory<Factory<Model>> */
    use HasFactory, LogsActivity;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName('pkl_application')
            ->logOnly(['status', 'placement_stage', 'source', 'industry_id', 'pkl_period_stage_id', 'start_date', 'end_date', 'rejection_reason'])
            ->logOnlyDirty()
            ->dontLogEmptyChanges();
    }

    protected $fillable = [
        'student_id',
        'industry_id',
        'academic_year_id',
        'pkl_period_stage_id',
        'status',
        'placement_stage',
        'source',
        'school_proposed_by',
        'start_date',
        'end_date',
        'rejection_reason',
    ];

    protected function casts(): array
    {
        return [
            'status' => PklApplicationStatus::class,
            'placement_stage' => PklPlacementStage::class,
            'start_date' => 'date',
            'end_date' => 'date',
        ];
    }

    /**
     * @return BelongsTo<Student, $this>
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * @return BelongsTo<Industry, $this>
     */
    public function industry(): BelongsTo
    {
        return $this->belongsTo(Industry::class);
    }

    /**
     * @return BelongsTo<AcademicYear, $this>
     */
    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    /**
     * @return BelongsTo<PklPeriodStage, $this>
     */
    public function periodStage(): BelongsTo
    {
        return $this->belongsTo(PklPeriodStage::class, 'pkl_period_stage_id');
    }

    /**
     * @return HasOne<PklSupervisor, $this>
     */
    public function supervisor(): HasOne
    {
        return $this->hasOne(PklSupervisor::class);
    }

    /**
     * @return HasMany<Journal, $this>
     */
    public function journals(): HasMany
    {
        return $this->hasMany(Journal::class);
    }

    /**
     * @return HasMany<Attendance, $this>
     */
    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class);
    }

    /**
     * @return HasOne<PklGrade, $this>
     */
    public function grade(): HasOne
    {
        return $this->hasOne(PklGrade::class);
    }

    /**
     * @return HasOne<PklReport, $this>
     */
    public function report(): HasOne
    {
        return $this->hasOne(PklReport::class);
    }

    /**
     * @return HasMany<Visit, $this>
     */
    public function visits(): HasMany
    {
        return $this->hasMany(Visit::class);
    }

    /**
     * @return HasMany<PklPlacementApproval, $this>
     */
    public function placementApprovals(): HasMany
    {
        return $this->hasMany(PklPlacementApproval::class)->with('approver')->orderBy('id');
    }

    /**
     * @param  Builder<self>  $query
     */
    public function scopeApproved(Builder $query): void
    {
        $query->where('status', PklApplicationStatus::Approved);
    }
}
