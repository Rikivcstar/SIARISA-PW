<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property string $code
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Collection<int, Classroom> $classrooms
 * @property-read Collection<int, Student> $students
 * @property-read Collection<int, PklStageQuota> $stageQuotas
 */
class Major extends Model
{
    /** @use HasFactory<Factory<Model>> */
    use HasFactory;

    protected $fillable = [
        'name',
        'code',
    ];

    /**
     * @return HasMany<Classroom, $this>
     */
    public function classrooms(): HasMany
    {
        return $this->hasMany(Classroom::class);
    }

    /**
     * @return HasMany<Student, $this>
     */
    public function students(): HasMany
    {
        return $this->hasMany(Student::class);
    }

    /**
     * @return HasMany<PklStageQuota, $this>
     */
    public function stageQuotas(): HasMany
    {
        return $this->hasMany(PklStageQuota::class);
    }
}
