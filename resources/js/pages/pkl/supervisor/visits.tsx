import { Head, router, useForm } from '@inertiajs/react';
import {
    faBuilding,
    faCalendarDays,
    faLocationDot,
    faPenToSquare,
    faPlus,
    faTrash,
    faUserCheck,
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSiarisaAlert } from '@/components/siarisa-alert';
import { formatDateIndo } from '@/lib/utils';

interface VisitItem {
    id: number;
    visit_date: string;
    notes: string;
    teacher_id: number;
    teacher?: {
        user?: { name: string } | null;
    } | null;
    created_at: string;
}

interface ApplicationItem {
    id: number;
    student: {
        nis: string;
        user: { name: string; email: string };
        classroom?: { name: string } | null;
        major?: { code: string; name: string } | null;
    };
    industry: { name: string; city: string | null };
    supervisor?: {
        teacher?: { user: { name: string } } | null;
    } | null;
    visits: VisitItem[];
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
    canManage: boolean;
}

export default function SupervisorVisitsIndex({
    applications,
    activeYear,
    canManage,
}: Props) {
    const alert = useSiarisaAlert();
    const items = applications.data ?? [];

    const [selectedApplication, setSelectedApplication] =
        useState<ApplicationItem | null>(null);
    const [editingVisit, setEditingVisit] = useState<VisitItem | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const form = useForm({
        pkl_application_id: '',
        visit_date: new Date().toISOString().slice(0, 10),
        notes: '',
    });

    const openCreateModal = (application: ApplicationItem) => {
        setSelectedApplication(application);
        setEditingVisit(null);
        form.clearErrors();
        form.setData({
            pkl_application_id: String(application.id),
            visit_date: new Date().toISOString().slice(0, 10),
            notes: '',
        });
        setIsModalOpen(true);
    };

    const openEditModal = (application: ApplicationItem, visit: VisitItem) => {
        setSelectedApplication(application);
        setEditingVisit(visit);
        form.clearErrors();
        form.setData({
            pkl_application_id: String(application.id),
            visit_date: visit.visit_date.split('T')[0],
            notes: visit.notes,
        });
        setIsModalOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (editingVisit) {
            form.put(`/pkl/supervisor/visits/${editingVisit.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setIsModalOpen(false);
                    setEditingVisit(null);
                },
            });
            return;
        }

        form.post('/pkl/supervisor/visits', {
            preserveScroll: true,
            onSuccess: () => {
                setIsModalOpen(false);
                setSelectedApplication(null);
                form.reset();
            },
        });
    };

    const handleDelete = (visit: VisitItem) => {
        alert.deleteConfirm(
            'Hapus Catatan Kunjungan?',
            `Yakin ingin menghapus catatan kunjungan tanggal ${formatDateIndo(visit.visit_date)}?`,
            () => {
                router.delete(`/pkl/supervisor/visits/${visit.id}`, {
                    preserveScroll: true,
                });
            },
        );
    };

    return (
        <>
            <Head title="Kunjungan Monitoring PKL - SIARISA" />

            <div className="flex w-full flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-2xl bg-[#181A20] text-[#D2F442]">
                                <FontAwesomeIcon
                                    icon={faUserCheck}
                                    className="size-4"
                                />
                            </div>
                            <h1 className="text-2xl font-black tracking-tight text-foreground">
                                Kunjungan Monitoring PKL
                            </h1>
                        </div>
                        <p className="mt-1 text-sm font-medium text-muted-foreground">
                            Catat hasil kunjungan monitoring ke tempat praktik
                            siswa bimbingan.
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
                                icon={faUserGraduate}
                                className="mb-3 size-10 text-muted-foreground/40"
                            />
                            <p className="text-sm font-bold text-foreground">
                                Belum ada siswa PKL bimbingan.
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Catatan kunjungan dapat diisi setelah siswa
                                memiliki penempatan PKL yang disetujui.
                            </p>
                        </div>
                    ) : (
                        items.map((application) => (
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
                                                {application.student.user.name}
                                            </div>
                                            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                <span>
                                                    NIS:{' '}
                                                    {application.student.nis}
                                                </span>
                                                {application.student.major && (
                                                    <>
                                                        <span>•</span>
                                                        <span className="rounded bg-[#D2F442] px-1.5 py-0.5 text-[10px] font-black text-[#181A20]">
                                                            {
                                                                application
                                                                    .student
                                                                    .major.code
                                                            }
                                                        </span>
                                                    </>
                                                )}
                                                {application.student
                                                    .classroom && (
                                                    <span>
                                                        {
                                                            application.student
                                                                .classroom.name
                                                        }
                                                    </span>
                                                )}
                                            </div>
                                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <FontAwesomeIcon
                                                        icon={faBuilding}
                                                        className="size-3"
                                                    />
                                                    {application.industry.name}
                                                </span>
                                                {application.supervisor
                                                    ?.teacher && (
                                                    <span>
                                                        • Guru:{' '}
                                                        {
                                                            application
                                                                .supervisor
                                                                .teacher.user
                                                                .name
                                                        }
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {canManage && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                openCreateModal(application)
                                            }
                                            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#181A20] px-4 py-2 text-xs font-black text-[#D2F442] transition-colors hover:bg-[#202229]"
                                        >
                                            <FontAwesomeIcon
                                                icon={faPlus}
                                                className="size-3"
                                            />
                                            <span>Tambah Kunjungan</span>
                                        </button>
                                    )}
                                </div>

                                {application.visits.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-border bg-background/40 p-4 text-xs font-medium text-muted-foreground">
                                        Belum ada catatan kunjungan untuk siswa
                                        ini.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {application.visits.map((visit) => (
                                            <div
                                                key={visit.id}
                                                className="rounded-2xl border border-border bg-background/60 p-4"
                                            >
                                                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-2 text-xs font-extrabold text-foreground">
                                                            <FontAwesomeIcon
                                                                icon={
                                                                    faCalendarDays
                                                                }
                                                                className="size-3.5 text-muted-foreground"
                                                            />
                                                            <span>
                                                                {formatDateIndo(
                                                                    visit.visit_date,
                                                                )}
                                                            </span>
                                                        </div>
                                                        <p className="mt-2 text-xs font-medium whitespace-pre-line text-foreground/90 md:text-sm">
                                                            {visit.notes}
                                                        </p>
                                                        <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                                                            <FontAwesomeIcon
                                                                icon={
                                                                    faLocationDot
                                                                }
                                                                className="size-3"
                                                            />
                                                            <span>
                                                                Dicatat oleh{' '}
                                                                {visit.teacher
                                                                    ?.user
                                                                    ?.name ??
                                                                    application
                                                                        .supervisor
                                                                        ?.teacher
                                                                        ?.user
                                                                        .name ??
                                                                    'Guru Pembimbing'}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {canManage && (
                                                        <div className="flex shrink-0 items-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    openEditModal(
                                                                        application,
                                                                        visit,
                                                                    )
                                                                }
                                                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-bold text-foreground transition-colors hover:bg-muted"
                                                            >
                                                                <FontAwesomeIcon
                                                                    icon={
                                                                        faPenToSquare
                                                                    }
                                                                    className="size-3"
                                                                />
                                                                <span>
                                                                    Ubah
                                                                </span>
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        visit,
                                                                    )
                                                                }
                                                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-500 hover:text-white dark:text-rose-400"
                                                            >
                                                                <FontAwesomeIcon
                                                                    icon={
                                                                        faTrash
                                                                    }
                                                                    className="size-3"
                                                                />
                                                                <span>
                                                                    Hapus
                                                                </span>
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))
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
                open={isModalOpen}
                onOpenChange={(open) => !open && setIsModalOpen(false)}
            >
                <DialogContent className="rounded-3xl border border-border bg-card p-6 shadow-2xl sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-black text-foreground">
                            {editingVisit
                                ? 'Ubah Catatan Kunjungan'
                                : 'Tambah Catatan Kunjungan'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground">
                            Siswa: {selectedApplication?.student.user.name}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="mt-2 space-y-4">
                        <div>
                            <Label
                                htmlFor="visit-date"
                                className="mb-1.5 block text-xs font-bold text-foreground"
                            >
                                Tanggal Kunjungan
                            </Label>
                            <Input
                                id="visit-date"
                                type="date"
                                value={form.data.visit_date}
                                onChange={(e) =>
                                    form.setData('visit_date', e.target.value)
                                }
                                className="rounded-xl"
                            />
                            {form.errors.visit_date && (
                                <p className="mt-1 text-xs font-bold text-rose-500">
                                    {form.errors.visit_date}
                                </p>
                            )}
                        </div>

                        <div>
                            <Label
                                htmlFor="visit-notes"
                                className="mb-1.5 block text-xs font-bold text-foreground"
                            >
                                Catatan Hasil Kunjungan
                            </Label>
                            <textarea
                                id="visit-notes"
                                value={form.data.notes}
                                onChange={(e) =>
                                    form.setData('notes', e.target.value)
                                }
                                rows={5}
                                placeholder="Tuliskan kondisi siswa, hasil diskusi dengan pembimbing industri, kendala, dan tindak lanjut..."
                                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:border-foreground focus:outline-none"
                            />
                            {form.errors.notes && (
                                <p className="mt-1 text-xs font-bold text-rose-500">
                                    {form.errors.notes}
                                </p>
                            )}
                            {form.errors.pkl_application_id && (
                                <p className="mt-1 text-xs font-bold text-rose-500">
                                    {form.errors.pkl_application_id}
                                </p>
                            )}
                        </div>

                        <DialogFooter className="gap-2 pt-3 sm:gap-0">
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="cursor-pointer rounded-xl border border-border px-4 py-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-muted/40"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="cursor-pointer rounded-xl bg-[#181A20] px-5 py-2 text-xs font-extrabold text-[#D2F442] transition-colors hover:bg-[#202229] disabled:opacity-60"
                            >
                                {form.processing
                                    ? 'Menyimpan...'
                                    : editingVisit
                                      ? 'Simpan Perubahan'
                                      : 'Simpan Catatan'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
