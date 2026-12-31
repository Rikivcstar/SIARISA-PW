<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\WelcomeController;
use App\Http\Controllers\Master\AcademicYearController;
use App\Http\Controllers\Master\ActivityLogController;
use App\Http\Controllers\Master\IndustryController;
use App\Http\Controllers\Master\IndustrySupervisorController;
use App\Http\Controllers\Master\MajorController;
use App\Http\Controllers\Master\SettingController;
use App\Http\Controllers\Master\StudentController;
use App\Http\Controllers\Master\TeacherController;
use App\Http\Controllers\Master\UserRoleController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\Pkl\AttendanceController;
use App\Http\Controllers\Pkl\IndustryGradeController;
use App\Http\Controllers\Pkl\JournalController;
use App\Http\Controllers\Pkl\PklApplicationController;
use App\Http\Controllers\Pkl\PklGradeController;
use App\Http\Controllers\Pkl\PklLetterController;
use App\Http\Controllers\Pkl\PklMonitoringController;
use App\Http\Controllers\Pkl\PklPeriodController;
use App\Http\Controllers\Pkl\ReportController;
use App\Http\Controllers\Pkl\StudentCertificateController;
use App\Http\Controllers\Pkl\SupervisorAttendanceController;
use App\Http\Controllers\Pkl\SupervisorGradeController;
use App\Http\Controllers\Pkl\SupervisorJournalController;
use App\Http\Controllers\Pkl\SupervisorStudentController;
use App\Http\Controllers\Pkl\VisitController;
use App\Http\Controllers\Ppdb\PpdbAdminController;
use App\Http\Controllers\Ppdb\PpdbApplicationController;
use App\Http\Controllers\Ppdb\PpdbDocumentController;
use App\Http\Controllers\Ppdb\PpdbPublicController;
use App\Http\Controllers\Ppdb\PpdbRegistrationController;
use App\Http\Controllers\Ppdb\PpdbWaveController;
use App\Models\PpdbWave;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', WelcomeController::class)->name('home');

Route::middleware('guest')->get('ppdb/login', function () {
    return Inertia::render('auth/ppdb-login', [
        'canResetPassword' => Features::enabled(Features::resetPasswords()),
        'status' => session('status'),
        'activeWave' => PpdbWave::where('is_active', true)->first(['id', 'name']),
    ]);
})->name('ppdb.login');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    // In-App Notification Center
    Route::get('notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('notifications/{id}/read', [NotificationController::class, 'markAsRead'])->name('notifications.read');
    Route::post('notifications/read-all', [NotificationController::class, 'markAllAsRead'])->name('notifications.read-all');

    // Custom Alert Demo Showcase
    Route::inertia('demo/alerts', 'demo/alerts')->name('demo.alerts');

    // Master Data Routes
    Route::prefix('master')->name('master.')->group(function () {
        Route::resource('industries', IndustryController::class)->except(['create', 'edit', 'show']);
        Route::resource('majors', MajorController::class)->except(['create', 'edit', 'show']);
        Route::post('industries/{industry}/supervisors', [IndustrySupervisorController::class, 'store'])
            ->name('industries.supervisors.store');
        Route::put('industry-supervisors/{industrySupervisor}', [IndustrySupervisorController::class, 'update'])
            ->name('industry-supervisors.update');
        Route::delete('industry-supervisors/{industrySupervisor}', [IndustrySupervisorController::class, 'destroy'])
            ->name('industry-supervisors.destroy');

        // Academic Years & Classrooms
        Route::resource('academic-years', AcademicYearController::class)->except(['create', 'edit', 'show']);
        Route::post('academic-years/{academicYear}/toggle-active', [AcademicYearController::class, 'toggleActive'])
            ->name('academic-years.toggle-active');
        Route::post('classrooms', [AcademicYearController::class, 'storeClassroom'])
            ->name('classrooms.store');
        Route::put('classrooms/{classroom}', [AcademicYearController::class, 'updateClassroom'])
            ->name('classrooms.update');
        Route::delete('classrooms/{classroom}', [AcademicYearController::class, 'destroyClassroom'])
            ->name('classrooms.destroy');

        // Teachers & Students
        Route::get('teachers/template', [TeacherController::class, 'importTemplate'])->name('teachers.template');
        Route::post('teachers/import', [TeacherController::class, 'import'])->name('teachers.import');
        Route::resource('teachers', TeacherController::class)->except(['create', 'edit', 'show']);
        Route::get('students/template', [StudentController::class, 'importTemplate'])->name('students.template');
        Route::post('students/import', [StudentController::class, 'import'])->name('students.import');
        Route::resource('students', StudentController::class)->except(['create', 'edit', 'show']);

        // Account roles (admin only)
        Route::get('users', [UserRoleController::class, 'index'])->name('users.index');
        Route::put('users/{user}/roles', [UserRoleController::class, 'update'])->name('users.roles.update');

        // School & Certificate Settings + Activity Logs
        Route::get('settings', [SettingController::class, 'index'])->name('settings.index');
        Route::post('settings', [SettingController::class, 'update'])->name('settings.update');
        Route::delete('settings/certificate-bg', [SettingController::class, 'resetCertificateBg'])->name('settings.reset-bg');
        Route::get('settings/certificate-preview', [SettingController::class, 'previewCertificate'])->name('settings.preview');
        Route::get('activity-logs', [ActivityLogController::class, 'index'])->name('activity-logs.index');
    });

    // Modul PKL (Praktik Kerja Lapangan)
    Route::prefix('pkl')->name('pkl.')->group(function () {
        Route::get('periods', [PklPeriodController::class, 'index'])->name('periods.index');
        Route::post('periods', [PklPeriodController::class, 'store'])->name('periods.store');
        Route::put('periods/{pklPeriod}', [PklPeriodController::class, 'update'])->name('periods.update');
        Route::delete('periods/{pklPeriod}', [PklPeriodController::class, 'destroy'])->name('periods.destroy');
        Route::post('periods/{pklPeriod}/stages', [PklPeriodController::class, 'storeStage'])->name('periods.stages.store');
        Route::put('periods/{pklPeriod}/stages/{stage}', [PklPeriodController::class, 'updateStage'])->name('periods.stages.update');
        Route::delete('periods/{pklPeriod}/stages/{stage}', [PklPeriodController::class, 'destroyStage'])->name('periods.stages.destroy');
        Route::post('periods/{pklPeriod}/stages/{stage}/quotas', [PklPeriodController::class, 'storeQuota'])->name('periods.stages.quotas.store');
        Route::get('my-application', fn () => redirect()->route('pkl.applications.index'))->name('my-application');
        Route::get('applications', [PklApplicationController::class, 'index'])->name('applications.index');
        Route::get('applications/export/pdf', [PklLetterController::class, 'exportPdf'])->name('applications.export.pdf');
        Route::post('applications', [PklApplicationController::class, 'store'])->name('applications.store');
        Route::get('applications/{application}/cover-letter', [PklLetterController::class, 'coverLetter'])->name('applications.cover-letter');
        Route::get('applications/{application}/assignment-letter', [PklLetterController::class, 'assignmentLetter'])->name('applications.assignment-letter');
        Route::get('applications/{application}/logbook', [PklLetterController::class, 'logbook'])->name('applications.logbook');
        Route::put('applications/{application}/verify', [PklApplicationController::class, 'verify'])->name('applications.verify');
        Route::put('applications/{application}/approve-stage', [PklApplicationController::class, 'approvePlacementStage'])->name('applications.approve-stage');
        Route::post('applications/school-placement', [PklApplicationController::class, 'proposeSchoolPlacement'])->name('applications.school-placement');
        Route::put('applications/{application}/assign-supervisors', [PklApplicationController::class, 'assignSupervisors'])->name('applications.assign-supervisors');
        Route::delete('applications/{application}', [PklApplicationController::class, 'destroy'])->name('applications.destroy');

        // Presensi & Absensi Siswa
        Route::get('attendance', [AttendanceController::class, 'index'])->name('attendance.index');
        Route::post('attendance', [AttendanceController::class, 'store'])->name('attendance.store');
        Route::put('attendance/{attendance}', [AttendanceController::class, 'update'])->name('attendance.update');
        Route::get('attendance/{attendance}/photo/{type}', [AttendanceController::class, 'photo'])->name('attendance.photo');

        // Jurnal Kegiatan Harian Siswa
        Route::get('journal', [JournalController::class, 'index'])->name('journal.index');
        Route::post('journal', [JournalController::class, 'store'])->name('journal.store');
        Route::put('journal/{journal}', [JournalController::class, 'update'])->name('journal.update');
        Route::delete('journal/{journal}', [JournalController::class, 'destroy'])->name('journal.destroy');

        // Validasi Jurnal & Presensi oleh Guru & Pembimbing DUDI
        Route::get('supervisor/students', [SupervisorStudentController::class, 'index'])->name('supervisor.students.index');
        Route::get('industry/students', [SupervisorStudentController::class, 'index'])->name('industry.students.index');
        Route::get('supervisor/attendances', [SupervisorAttendanceController::class, 'index'])->name('supervisor.attendances.index');
        Route::get('industry/attendances', [SupervisorAttendanceController::class, 'index'])->name('industry.attendances.index');
        Route::put('supervisor/attendances/{attendance}/validate', [SupervisorAttendanceController::class, 'validateAttendance'])->name('supervisor.attendances.validate');
        Route::get('supervisor/journals', [SupervisorJournalController::class, 'index'])->name('supervisor.journals.index');
        Route::put('supervisor/journals/{journal}/validate', [SupervisorJournalController::class, 'validateJournal'])->name('supervisor.journals.validate');
        Route::get('industry/journals', fn () => redirect()->route('pkl.supervisor.journals.index'))->name('industry.journals.index');

        // Catatan Kunjungan Monitoring Guru
        Route::get('supervisor/visits', [VisitController::class, 'index'])->name('supervisor.visits.index');
        Route::post('supervisor/visits', [VisitController::class, 'store'])->name('supervisor.visits.store');
        Route::put('supervisor/visits/{visit}', [VisitController::class, 'update'])->name('supervisor.visits.update');
        Route::delete('supervisor/visits/{visit}', [VisitController::class, 'destroy'])->name('supervisor.visits.destroy');

        // Laporan Akhir PKL
        Route::get('reports', [ReportController::class, 'index'])->name('reports.index');
        Route::post('reports', [ReportController::class, 'store'])->name('reports.store');
        Route::put('reports/{report}/review', [ReportController::class, 'review'])->name('reports.review');
        Route::get('reports/{report}/download', [ReportController::class, 'download'])->name('reports.download');

        // Rekap Monitoring PKL (Admin & Koordinator)
        Route::get('monitoring', [PklMonitoringController::class, 'index'])->name('monitoring.index');
        Route::get('monitoring/export/excel', [PklMonitoringController::class, 'exportExcel'])->name('monitoring.export.excel');

        // Tahap 5: Penilaian PKL & Sertifikat
        // Rekap Nilai Admin & Koordinator
        Route::get('grades', [PklGradeController::class, 'index'])->name('grades.index');
        Route::get('grades/export/excel', [PklGradeController::class, 'exportExcel'])->name('grades.export.excel');
        Route::get('grades/export/pdf', [PklGradeController::class, 'exportPdf'])->name('grades.export.pdf');
        Route::post('grades/{application}/admin', [PklGradeController::class, 'adminStore'])->name('grades.admin.store');

        // Penilaian Guru Pembimbing (40%)
        Route::get('supervisor/grades', [SupervisorGradeController::class, 'index'])->name('supervisor.grades.index');
        Route::post('supervisor/grades/{application}', [SupervisorGradeController::class, 'store'])->name('supervisor.grades.store');

        // Penilaian Pembimbing Industri (60%)
        Route::get('industry/grades', [IndustryGradeController::class, 'index'])->name('industry.grades.index');
        Route::post('industry/grades/{application}', [IndustryGradeController::class, 'store'])->name('industry.grades.store');

        // Portal Nilai Siswa & Unduh Sertifikat
        Route::get('my-grade', [StudentCertificateController::class, 'myGrade'])->name('my-grade.index');
        Route::get('my-grade/certificate', [StudentCertificateController::class, 'downloadCertificate'])->name('my-grade.certificate');
        Route::get('grades/{grade}/certificate', [StudentCertificateController::class, 'adminDownloadCertificate'])->name('grades.certificate');
    });

    // Modul PPDB (Penerimaan Peserta Didik Baru)
    Route::prefix('ppdb')->name('ppdb.')->group(function () {
        // Admin: Kelola Gelombang PPDB
        Route::get('waves', [PpdbWaveController::class, 'index'])->name('waves.index');
        Route::post('waves', [PpdbWaveController::class, 'store'])->name('waves.store');
        Route::put('waves/{wave}', [PpdbWaveController::class, 'update'])->name('waves.update');
        Route::delete('waves/{wave}', [PpdbWaveController::class, 'destroy'])->name('waves.destroy');
        Route::post('waves/{wave}/toggle-active', [PpdbWaveController::class, 'toggleActive'])->name('waves.toggle-active');

        // Admin: Manajemen Pendaftar
        Route::get('admin', [PpdbAdminController::class, 'index'])->name('admin.index');
        Route::get('admin/export/excel', [PpdbAdminController::class, 'exportExcel'])->name('admin.export.excel');
        Route::get('admin/{applicant}', [PpdbAdminController::class, 'show'])->name('admin.show');
        Route::get('admin/{applicant}/proof', [PpdbAdminController::class, 'downloadProof'])->name('admin.proof');
        Route::put('admin/{applicant}/result', [PpdbAdminController::class, 'setResult'])->name('admin.set-result');
        Route::put('admin/documents/{document}/verify', [PpdbAdminController::class, 'verifyDocument'])->name('admin.verify-document');

        // Portal Calon Siswa (applicant role)
        Route::middleware('verified')->group(function () {
            Route::get('apply', [PpdbApplicationController::class, 'show'])->name('apply');
            Route::post('apply', [PpdbApplicationController::class, 'store'])->name('apply.store');
            Route::post('apply/submit', [PpdbApplicationController::class, 'submit'])->name('apply.submit');
            Route::post('apply/register', [PpdbRegistrationController::class, 'store'])->name('apply.register');
            Route::get('apply/proof', [PpdbApplicationController::class, 'downloadProof'])->name('apply.proof');
            Route::post('apply/documents', [PpdbDocumentController::class, 'store'])->name('documents.store');
            Route::delete('apply/documents/{document}', [PpdbDocumentController::class, 'destroy'])->name('documents.destroy');
            Route::get('apply/documents/{document}/download', [PpdbDocumentController::class, 'download'])->name('documents.download');
        });

        // Pengumuman Hasil Seleksi PPDB
        Route::get('results', [PpdbPublicController::class, 'results'])->name('results');
    });
});

require __DIR__.'/settings.php';
