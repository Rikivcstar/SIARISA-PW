<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\PpdbApplicantStatus;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

/**
 * @property int $id
 * @property int $user_id
 * @property int $ppdb_wave_id
 * @property string $full_name
 * @property string|null $nisn
 * @property string|null $birth_place
 * @property Carbon|null $birth_date
 * @property string|null $gender
 * @property string|null $religion
 * @property string|null $address
 * @property string|null $phone
 * @property string|null $parent_name
 * @property string|null $parent_phone
 * @property string|null $origin_school
 * @property int|null $graduation_year
 * @property int|null $major_choice_1_id
 * @property int|null $major_choice_2_id
 * @property PpdbApplicantStatus $status
 * @property string|null $rejection_notes
 * @property Carbon|null $submitted_at
 * @property Carbon|null $registered_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User $user
 * @property-read PpdbWave $wave
 * @property-read Collection<int, PpdbDocument> $documents
 * @property-read Major|null $majorChoice1
 * @property-read Major|null $majorChoice2
 * @property-read Student|null $student
 */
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
        'status' => PpdbApplicantStatus::class,
        'birth_date' => 'date',
        'submitted_at' => 'datetime',
        'registered_at' => 'datetime',
    ];

    // Relations
    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<PpdbWave, $this>
     */
    public function wave(): BelongsTo
    {
        return $this->belongsTo(PpdbWave::class, 'ppdb_wave_id');
    }

    /**
     * @return HasMany<PpdbDocument, $this>
     */
    public function documents(): HasMany
    {
        return $this->hasMany(PpdbDocument::class);
    }

    /**
     * @return BelongsTo<Major, $this>
     */
    public function majorChoice1(): BelongsTo
    {
        return $this->belongsTo(Major::class, 'major_choice_1_id');
    }

    /**
     * @return BelongsTo<Major, $this>
     */
    public function majorChoice2(): BelongsTo
    {
        return $this->belongsTo(Major::class, 'major_choice_2_id');
    }

    /**
     * @return HasOne<Student, $this>
     */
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
        return $this->status === PpdbApplicantStatus::Accepted
            && ! $this->student()->exists();
    }

    public function hasRequiredDocuments(): bool
    {
        $requiredTypes = ['kk', 'akta', 'ijazah_skl', 'foto'];
        $uploadedTypes = $this->documents->pluck('type')->all();

        return count(array_diff($requiredTypes, $uploadedTypes)) === 0;
    }
}
