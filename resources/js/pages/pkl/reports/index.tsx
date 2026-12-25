import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    faBuilding,
    faCircleCheck,
    faCircleXmark,
    faClock,
    faDownload,
    faFilePdf,
    faUpload,
    faUserGraduate,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { formatDateIndo } from '@/lib/utils';

interface ReportItem {
    id: number;
    original_name: string;
    file_size: number | null;
    status: 'pending' | 'approved' | 'rejected';
    submitted_at: string | null;
    reviewed_at: string | null;
    review_notes: string | null;
    reviewer?: { name: string } | null;
}

interface ApplicationItem {
    id: number;
    start_date: string | null;
    end_date: string | null;
    student: {
        nis: string;
        user: { name: string; email: string };
        classroom?: { name: string } | null;
        major?: { name: string; code: string } | null;
    };
    industry: { name: string; city: string | null };
    supervisor?: {
        teacher?: { user: { name: string } } | null;
    } | null;
    report?: ReportItem | null;
}

interface Props {
    applications: {
        data: ApplicationItem[];
        current_page: number;
        last_page: number;
        total: number;
        from: number | null;
        to: number | null;
        links: { url: string | null; label: string; active: boolean }[];
    };
    activeYear?: { name: string } | null;
}

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
    pending: {
        label: 'Menunggu Peninjauan',
        cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    },
    approved: {
        label: 'Disetujui',
        cls: 'bg-emerald-500/15 text-emerald-600 dark:text-[#D2F442] border-emerald-500/30',
    },
    rejected: {
        label: 'Perlu Revisi',
        cls: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
    },
};

export default function PklReportsIndex({ applications, activeYear }: Props) {
    const { auth } = usePage().props as {
        auth: { user: { roles?: string[] } };
    };
    const roles = auth.user.roles ?? [];
    const isStudent = roles.includes('student');
    const canReview =
        roles.includes('admin') ||
        roles.includes('headmaster') ||
        roles.includes('teacher');

    const items = applications.data ?? [];

    const [uploadApplication, setUploadApplication] =
        useState<ApplicationItem | null>(null);
    const uploadForm = useForm<{ file: File | null }>({ file: null });

    const [reviewingReport, setReviewingReport] = useState<ReportItem | null>(
        null,
    );
    const reviewForm = useForm({ status: 'approved', review_notes: '' });

    const openUploadModal = (application: ApplicationItem) => {
        setUploadApplication(application);
        uploadForm.clearErrors();
        uploadForm.setData('file', null);
    };

    const handleUploadSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        uploadForm.post('/pkl/reports', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setUploadApplication(null);
                uploadForm.reset();
            },
        });
    };

    const openReviewModal = (report: ReportItem) => {
        setReviewingReport(report);
        reviewForm.clearErrors();
        reviewForm.setData({
            status: 'approved',
            review_notes: report.review_notes ?? '',
        });
    };

    const handleReviewSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!reviewingReport) return;

        reviewForm.put(`/pkl/reports/${reviewingReport.id}/review`, {
            preserveScroll: true,
            onSuccess: () => {
                setReviewingReport(null);
                reviewForm.reset();
            },
        });
    };

    const handleDownload = (report: ReportItem) => {
        window.open(
            `/pkl/reports/${report.id}/download`,
            '_blank',
            'noopener,noreferrer',
        );
    };

    return (
        <>
            <Head title="Laporan Akhir PKL - SIARISA" />

            <div className="flex w-full flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-2xl bg-[#181A20] text-[#D2F442]">
                                <FontAwesomeIcon
                                    icon={faFilePdf}
                                    className="size-4"
                                />
                            </div>
                            <h1 className="text-2xl font-black tracking-tight text-foreground">
                                Laporan Akhir PKL
                            </h1>
                        </div>
                        <p className="mt-1 text-sm font-medium text-muted-foreground">
                            {isStudent
                                ? 'Unggah laporan akhir PKL dalam format PDF dan pantau hasil peninjauannya.'
                                : 'Tinjau dan unduh laporan akhir PKL siswa bimbingan.'}
                        </p>
                    </div>

                    <span className="w-fit rounded-2xl border border-border bg-card px-3.5 py-1.5 text-xs font-black text-foreground shadow-xs">
                        Tahun Ajaran: {activeYear?.name || '-'}
                    </span>
                </div>

                <div className="space-y-4">
                    {items.length === 0 ? (
                        <div className="rounded-3xl border border-border bg-card p-12 text-center shadow-xs">
                            <FontAwesomeIcon
                                icon={faFilePdf}
                                className="mb-3 size-10 text-muted-foreground/40"
                            />
                            <p className="text-sm font-bold text-foreground">
                                Belum ada data penempatan PKL.
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Laporan akhir dapat diunggah setelah penempatan
                                PKL siswa disetujui.
                            </p>
                        </div>
                    ) : (
                        items.map((application) => {
                            const report = application.report;
                            const badge = report
                                ? (STATUS_BADGE[report.status] ??
                                  STATUS_BADGE.pending)
                                : null;

                            return (
                                <div
                                    key={application.id}
                                    className="space-y-4 rounded-3xl border border-border bg-card p-5 shadow-xs md:p-6"
                                >
                                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                                        <div className="flex items-start gap-3">
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#181A20] text-[#D2F442]">
                                                <FontAwesomeIcon
                                                    icon={faUserGraduate}
                                                    className="size-4"
                                                />
                                            </div>
                                            <div>
                                                <div className="text-sm font-extrabold text-foreground">
                                                    {
                                                        application.student.user
                                                            .name
                                                    }
                                                </div>
                                                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                    <span>
                                                        NIS:{' '}
                                                        {
                                                            application.student
                                                                .nis
                                                        }
                                                    </span>
                                                    {application.student
                                                        .major && (
                                                        <>
                                                            <span>•</span>
                                                            <span className="rounded bg-[#D2F442] px-1.5 py-0.5 text-[10px] font-black text-[#181A20]">
                                                                {
                                                                    application
                                                                        .student
                                                                        .major
                                                                        .code
                                                                }
                                                            </span>
                                                        </>
                                                    )}
                                                    {application.student
                                                        .classroom && (
                                                        <span>
                                                            {
                                                                application
                                                                    .student
                                                                    .classroom
                                                                    .name
                                                            }
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                                                    <FontAwesomeIcon
                                                        icon={faBuilding}
                                                        className="size-3"
                                                    />
                                                    <span>
                                                        {
                                                            application.industry
                                                                .name
                                                        }
                                                    </span>
                                                    {application.supervisor
                                                        ?.teacher && (
                                                        <span>
                                                            • Guru:{' '}
                                                            {
                                                                application
                                                                    .supervisor
                                                                    .teacher
                                                                    .user.name
                                                            }
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {badge && (
                                            <span
                                                className={`inline-flex items-center gap-1.5 self-start rounded-full border px-3 py-1 text-[11px] font-black ${badge.cls}`}
                                            >
                                                {report?.status ===
                                                    'approved' && (
                                                    <FontAwesomeIcon
                                                        icon={faCircleCheck}
                                                        className="size-3"
                                                    />
                                                )}
                                                {report?.status ===
                                                    'rejected' && (
                                                    <FontAwesomeIcon
                                                        icon={faCircleXmark}
                                                        className="size-3"
                                                    />
                                                )}
                                                {report?.status ===
                                                    'pending' && (
                                                    <FontAwesomeIcon
                                                        icon={faClock}
                                                        className="size-3"
                                                    />
                                                )}
                                                {badge.label}
                                            </span>
                                        )}
                                    </div>

                                    {report ? (
                                        <div className="space-y-3 rounded-2xl border border-border bg-background/60 p-4">
                                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2 text-xs font-extrabold text-foreground">
                                                        <FontAwesomeIcon
                                                            icon={faFilePdf}
                                                            className="size-3.5 text-rose-500"
                                                        />
                                                        <span className="truncate">
                                                            {
                                                                report.original_name
                                                            }
                                                        </span>
                                                    </div>
                                                    <div className="mt-0.5 text-[11px] text-muted-foreground">
                                                        Diunggah{' '}
                                                        {formatDateIndo(
                                                            report.submitted_at,
                                                        )}
                                                        {report.reviewed_at &&
                                                            ` • Ditinjau ${formatDateIndo(report.reviewed_at)}`}
                                                        {report.reviewer &&
                                                            ` oleh ${report.reviewer.name}`}
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDownload(
                                                                report,
                                                            )
                                                        }
                                                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-bold text-foreground transition-colors hover:bg-muted"
                                                    >
                                                        <FontAwesomeIcon
                                                            icon={faDownload}
                                                            className="size-3"
                                                        />
                                                        <span>Unduh</span>
                                                    </button>

                                                    {isStudent && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openUploadModal(
                                                                    application,
                                                                )
                                                            }
                                                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#181A20] px-3 py-1.5 text-xs font-bold text-[#D2F442] transition-colors hover:bg-[#202229]"
                                                        >
                                                            <FontAwesomeIcon
                                                                icon={faUpload}
                                                                className="size-3"
                                                            />
                                                            <span>
                                                                Ganti Laporan
                                                            </span>
                                                        </button>
                                                    )}

                                                    {canReview && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openReviewModal(
                                                                    report,
                                                                )
                                                            }
                                                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#181A20] px-3 py-1.5 text-xs font-bold text-[#D2F442] transition-colors hover:bg-[#202229]"
                                                        >
                                                            <FontAwesomeIcon
                                                                icon={
                                                                    faCircleCheck
                                                                }
                                                                className="size-3"
                                                            />
                                                            <span>Tinjau</span>
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            {report.review_notes && (
                                                <div
                                                    className={`rounded-xl border p-3 text-xs font-medium ${report.status === 'rejected' ? 'border-rose-500/20 bg-rose-500/10 text-rose-600 dark:text-rose-400' : 'border-border bg-muted/30 text-foreground'}`}
                                                >
                                                    <span className="font-black">
                                                        Catatan Peninjau:{' '}
                                                    </span>
                                                    {report.review_notes}
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-dashed border-border bg-background/40 p-4 sm:flex-row sm:items-center">
                                            <p className="text-xs font-medium text-muted-foreground">
                                                Belum ada laporan akhir yang
                                                diunggah.
                                            </p>
                                            {isStudent && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openUploadModal(
                                                            application,
                                                        )
                                                    }
                                                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#181A20] px-4 py-2 text-xs font-black text-[#D2F442] transition-colors hover:bg-[#202229]"
                                                >
                                                    <FontAwesomeIcon
                                                        icon={faUpload}
                                                        className="size-3"
                                                    />
                                                    <span>
                                                        Unggah Laporan Akhir
                                                    </span>
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>

                {applications.last_page > 1 && (
                    <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 text-xs text-muted-foreground sm:flex-row">
                        <span>
                            Menampilkan {applications.from ?? 0} s/d{' '}
                            {applications.to ?? 0} dari {applications.total}{' '}
                            siswa
                        </span>
                        <div className="flex items-center gap-1">
                            {applications.links.map((link, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    disabled={!link.url}
                                    onClick={() =>
                                        link.url && router.visit(link.url)
                                    }
                                    className={`cursor-pointer rounded-xl px-3 py-1.5 font-bold transition-colors ${link.active ? 'bg-[#181A20] text-[#D2F442]' : 'text-muted-foreground hover:bg-muted/40'} ${!link.url ? 'cursor-not-allowed opacity-40' : ''}`}
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <Dialog
                open={Boolean(uploadApplication)}
                onOpenChange={(open) => !open && setUploadApplication(null)}
            >
                <DialogContent className="rounded-3xl border border-border bg-card p-6 shadow-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-black text-foreground">
                            {uploadApplication?.report
                                ? 'Ganti Laporan Akhir PKL'
                                : 'Unggah Laporan Akhir PKL'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground">
                            Siswa: {uploadApplication?.student.user.name}.
                            Format PDF, maksimal 10 MB.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        onSubmit={handleUploadSubmit}
                        className="mt-2 space-y-4"
                    >
                        <div>
                            <Label
                                htmlFor="report-file"
                                className="mb-1.5 block text-xs font-bold text-foreground"
                            >
                                Berkas Laporan Akhir (PDF)
                            </Label>
                            <input
                                id="report-file"
                                type="file"
                                accept="application/pdf,.pdf"
                                onChange={(e) =>
                                    uploadForm.setData(
                                        'file',
                                        e.target.files?.[0] ?? null,
                                    )
                                }
                                className="block w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold file:mr-3 file:rounded-lg file:border-0 file:bg-[#181A20] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-[#D2F442]"
                            />
                            {uploadForm.errors.file && (
                                <p className="mt-1 text-xs font-bold text-rose-500">
                                    {uploadForm.errors.file}
                                </p>
                            )}
                        </div>

                        <DialogFooter className="gap-2 pt-3 sm:gap-0">
                            <button
                                type="button"
                                onClick={() => setUploadApplication(null)}
                                className="cursor-pointer rounded-xl border border-border px-4 py-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-muted/40"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={
                                    uploadForm.processing ||
                                    !uploadForm.data.file
                                }
                                className="cursor-pointer rounded-xl bg-[#181A20] px-5 py-2 text-xs font-extrabold text-[#D2F442] transition-colors hover:bg-[#202229] disabled:opacity-60"
                            >
                                {uploadForm.processing
                                    ? 'Mengunggah...'
                                    : 'Unggah Laporan'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={Boolean(reviewingReport)}
                onOpenChange={(open) => !open && setReviewingReport(null)}
            >
                <DialogContent className="rounded-3xl border border-border bg-card p-6 shadow-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-black text-foreground">
                            Tinjau Laporan Akhir PKL
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground">
                            {reviewingReport?.original_name}
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        onSubmit={handleReviewSubmit}
                        className="mt-2 space-y-4"
                    >
                        <div>
                            <Label
                                htmlFor="review-status"
                                className="mb-1.5 block text-xs font-bold text-foreground"
                            >
                                Keputusan Peninjauan
                            </Label>
                            <select
                                id="review-status"
                                value={reviewForm.data.status}
                                onChange={(e) =>
                                    reviewForm.setData('status', e.target.value)
                                }
                                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground"
                            >
                                <option value="approved">
                                    Setujui Laporan
                                </option>
                                <option value="rejected">Perlu Revisi</option>
                            </select>
                            {reviewForm.errors.status && (
                                <p className="mt-1 text-xs font-bold text-rose-500">
                                    {reviewForm.errors.status}
                                </p>
                            )}
                        </div>

                        <div>
                            <Label
                                htmlFor="review-notes"
                                className="mb-1.5 block text-xs font-bold text-foreground"
                            >
                                Catatan Peninjauan{' '}
                                {reviewForm.data.status === 'rejected' && (
                                    <span className="text-rose-500">*</span>
                                )}
                            </Label>
                            <textarea
                                id="review-notes"
                                value={reviewForm.data.review_notes}
                                onChange={(e) =>
                                    reviewForm.setData(
                                        'review_notes',
                                        e.target.value,
                                    )
                                }
                                rows={4}
                                placeholder="Tuliskan catatan atau arahan perbaikan laporan..."
                                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:border-foreground focus:outline-none"
                            />
                            {reviewForm.errors.review_notes && (
                                <p className="mt-1 text-xs font-bold text-rose-500">
                                    {reviewForm.errors.review_notes}
                                </p>
                            )}
                        </div>

                        <DialogFooter className="gap-2 pt-3 sm:gap-0">
                            <button
                                type="button"
                                onClick={() => setReviewingReport(null)}
                                className="cursor-pointer rounded-xl border border-border px-4 py-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-muted/40"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={reviewForm.processing}
                                className="cursor-pointer rounded-xl bg-[#181A20] px-5 py-2 text-xs font-extrabold text-[#D2F442] transition-colors hover:bg-[#202229] disabled:opacity-60"
                            >
                                {reviewForm.processing
                                    ? 'Menyimpan...'
                                    : 'Simpan Keputusan'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
