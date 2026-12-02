<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\PpdbApplicantStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

class PpdbApplicant extends Model
{
    use LogsActivity;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName('ppdb_applicant')
            ->logOnly(['full_name', 'status', 'major_choice_1_id', 'rejection_notes', 'registered_at'])
            ->logOnlyDirty()
            ->dontLogEmptyChanges();
    }
    protected $fillable = [
        'user_id',
        'ppdb_wave_id',
        'full_name',
        'nisn',
        'birth_place',
        'birth_date',
        'gender',
        'religion',
        'address',
        'phone',
        'parent_name',
        'parent_phone',
        'origin_school',
        'graduation_year',
        'major_choice_1_id',
        'major_choice_2_id',
        'status',
        'rejection_notes',
        'submitted_at',
        'registered_at',
    ];

    protected $casts = [
        'status'       => PpdbApplicantStatus::class,
        'birth_date'   => 'date',
        'submitted_at' => 'datetime',
        'registered_at' => 'datetime',
    ];

    // Relations
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function wave(): BelongsTo
    {
        return $this->belongsTo(PpdbWave::class, 'ppdb_wave_id');
    }

    public function documents(): HasMany
    {
        return $this->hasMany(PpdbDocument::class);
    }

    public function majorChoice1(): BelongsTo
    {
        return $this->belongsTo(Major::class, 'major_choice_1_id');
    }

    public function majorChoice2(): BelongsTo
    {
        return $this->belongsTo(Major::class, 'major_choice_2_id');
    }

    public function student(): HasOne
    {
        return $this->hasOne(Student::class, 'ppdb_applicant_id');
    }

    // Helpers
    public function isAccepted(): bool
    {
        return $this->status === PpdbApplicantStatus::Accepted;
    }

    public function isEligibleToRegister(): bool
    {
        return $this->status === PpdbApplicantStatus::Accepted && $this->student === null;
    }

    public function hasRequiredDocuments(): bool
    {
        $requiredTypes = ['kk', 'akta', 'ijazah_skl', 'foto'];
        $uploadedTypes = $this->documents->pluck('type')->all();

        return count(array_diff($requiredTypes, $uploadedTypes)) === 0;
    }
}
