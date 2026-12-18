<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('industries', function (Blueprint $table): void {
            $table->decimal('latitude', 10, 7)->nullable()->after('city');
            $table->decimal('longitude', 10, 7)->nullable()->after('latitude');
            $table->unsignedInteger('radius_meters')->default(150)->after('longitude');
        });

        Schema::table('attendances', function (Blueprint $table): void {
            $table->decimal('check_in_lat', 10, 7)->nullable()->after('check_in');
            $table->decimal('check_in_lng', 10, 7)->nullable()->after('check_in_lat');
            $table->unsignedInteger('check_in_distance_m')->nullable()->after('check_in_lng');
            $table->string('check_in_photo')->nullable()->after('check_in_distance_m');

            $table->decimal('check_out_lat', 10, 7)->nullable()->after('check_out');
            $table->decimal('check_out_lng', 10, 7)->nullable()->after('check_out_lat');
            $table->unsignedInteger('check_out_distance_m')->nullable()->after('check_out_lng');
            $table->string('check_out_photo')->nullable()->after('check_out_distance_m');

            $table->enum('validation_status', ['pending', 'approved', 'rejected'])->default('pending')->index()->after('note');
            $table->foreignId('validated_by')->nullable()->constrained('users')->nullOnDelete()->after('validation_status');
            $table->timestamp('validated_at')->nullable()->after('validated_by');
            $table->text('validation_notes')->nullable()->after('validated_at');

            $table->string('ip_address', 45)->nullable()->after('validation_notes');
            $table->string('user_agent', 255)->nullable()->after('ip_address');
        });
    }

    public function down(): void
    {
        Schema::table('attendances', function (Blueprint $table): void {
            $table->dropForeign(['validated_by']);
            $table->dropColumn([
                'check_in_lat',
                'check_in_lng',
                'check_in_distance_m',
                'check_in_photo',
                'check_out_lat',
                'check_out_lng',
                'check_out_distance_m',
                'check_out_photo',
                'validation_status',
                'validated_by',
                'validated_at',
                'validation_notes',
                'ip_address',
                'user_agent',
            ]);
        });

        Schema::table('industries', function (Blueprint $table): void {
            $table->dropColumn(['latitude', 'longitude', 'radius_meters']);
        });
    }
};
