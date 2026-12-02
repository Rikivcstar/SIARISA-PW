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
 * @property float|null $industry_grade
 * @property float|null $teacher_grade
 * @property float|null $final_grade
 * @property string|null $predicate
 * @property string|null $certificate_number
 * @property Carbon|null $certificate_date
 * @property string|null $industry_notes
 * @property string|null $teacher_notes
 * @property string|null $notes
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read PklApplication $pklApplication
 * @property-read string $predicate_label
 */
class PklGrade extends Model
{
    use LogsActivity;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName('pkl_grade')
            ->logOnly(['industry_grade', 'teacher_grade', 'final_grade', 'predicate', 'certificate_number'])
            ->logOnlyDirty()
            ->dontLogEmptyChanges();
    }
    protected $fillable = [
        'pkl_application_id',
        'industry_grade',
        'teacher_grade',
        'final_grade',
        'predicate',
        'certificate_number',
        'certificate_date',
        'industry_notes',
        'teacher_notes',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'industry_grade' => 'decimal:2',
            'teacher_grade' => 'decimal:2',
            'final_grade' => 'decimal:2',
            'certificate_date' => 'date',
        ];
    }

    public function pklApplication(): BelongsTo
    {
        return $this->belongsTo(PklApplication::class);
    }

    /**
     * Calculate final grade and predicate.
     * Default: 60% industry + 40% teacher.
     */
    public function calculateFinalGrade(float $industryWeight = 0.6, float $teacherWeight = 0.4): ?float
    {
        if ($this->industry_grade === null || $this->teacher_grade === null) {
            return null;
        }

        $computed = round(
            ((float) $this->industry_grade * $industryWeight) + ((float) $this->teacher_grade * $teacherWeight),
            2,
        );

        $this->final_grade = $computed;
        $this->predicate = self::determinePredicate($computed);

        return $computed;
    }

    /**
     * Determine predicate letter from grade score (0-100).
     */
    public static function determinePredicate(float $score): string
    {
        return match (true) {
            $score >= 85.0 => 'A',
            $score >= 75.0 => 'B',
            $score >= 60.0 => 'C',
            default => 'D',
        };
    }

    /**
     * Predicate descriptive Indonesian label.
     */
    public function getPredicateLabelAttribute(): string
    {
        return match ($this->predicate) {
            'A' => 'Sangat Baik (Amat Baik)',
            'B' => 'Baik',
            'C' => 'Cukup',
            'D' => 'Kurang',
            default => '-',
        };
    }

    /**
     * Check if grade is completed and eligible for certificate.
     */
    public function isCompleted(): bool
    {
        return $this->final_grade !== null && $this->predicate !== null;
    }

    /**
     * Generate unique certificate number.
     * Format: SMK-IT/PKL/{YEAR}/{MAJOR}/{ID}
     */
    public function generateCertificateNumber(): string
    {
        $year = $this->certificate_date?->format('Y') ?? Carbon::now()->format('Y');
        $majorCode = $this->pklApplication?->student?->major?->code ?? 'PKL';
        $paddedId = str_pad((string) $this->id, 4, '0', STR_PAD_LEFT);

        return "SMK-IT/PKL/{$year}/{$majorCode}/{$paddedId}";
    }
}
