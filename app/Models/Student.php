<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property string $nis
 * @property string|null $nisn
 * @property int|null $classroom_id
 * @property int $major_id
 * @property int|null $ppdb_applicant_id
 * @property string $status
 * @property string|null $phone
 * @property string|null $address
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User $user
 */
class Student extends Model
{
    /** @use HasFactory<Factory<Model>> */
    use HasFactory;

    protected $fillable = [
        'user_id',
        'nis',
        'nisn',
        'classroom_id',
        'major_id',
        'ppdb_applicant_id',
        'status',
        'phone',
        'address',
    ];

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<Classroom, $this>
     */
    public function classroom(): BelongsTo
    {
        return $this->belongsTo(Classroom::class);
    }

    /**
     * @return BelongsTo<Major, $this>
     */
    public function major(): BelongsTo
    {
        return $this->belongsTo(Major::class);
    }

    /**
     * @return HasMany<PklApplication, $this>
     */
    public function pklApplications(): HasMany
    {
        return $this->hasMany(PklApplication::class);
    }

    /**
     * @return HasOne<PklApplication, $this>
     */
    public function activePklApplication(): HasOne
    {
        return $this->hasOne(PklApplication::class)->latestOfMany();
    }

    /**
     * Scope to filter by status.
     *
     * @param  Builder<self>  $query
     */
    public function scopeActive(Builder $query): void
    {
        $query->where('status', 'active');
    }
}
