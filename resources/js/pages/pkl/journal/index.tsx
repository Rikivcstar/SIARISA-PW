import { Head, router, useForm } from '@inertiajs/react';
import {
    faArrowRotateLeft,
    faBookOpenReader,
    faBuilding,
    faCalendarDays,
    faCheck,
    faCircleCheck,
    faCircleExclamation,
    faCircleXmark,
    faClock,
    faFilePdf,
    faLocationDot,
    faLock,
    faPaperPlane,
    faPenToSquare,
    faPlus,
    faRotateRight,
    faTrash,
    faUserCheck,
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
import { RichTextContent } from '@/components/rich-text-content';
import { RichTextEditor } from '@/components/rich-text-editor';
import { useSiarisaAlert } from '@/components/siarisa-alert';
import { formatDateIndo } from '@/lib/utils';

interface JournalItem {
    id: number;
    pkl_application_id: number;
    date: string;
    activity: string;
    location: string | null;
    status: 'pending' | 'validated' | 'rejected';
    validated_at: string | null;
    rejection_reason: string | null;
    created_at: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedJournals {
    data: JournalItem[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
}

interface Props {
    activeYear: { id: number; name: string } | null;
    application: {
        id: number;
        status: string;
        start_date: string | null;
        end_date: string | null;
        industry: {
            id: number;
            name: string;
            city: string | null;
            address: string | null;
        };
        supervisor?: {
            teacher?: {
                nip: string | null;
                user: { name: string; email: string };
            } | null;
            industry_supervisor?: {
                position: string | null;
                user: { name: string; email: string };
            } | null;
        } | null;
    } | null;
    journals: PaginatedJournals | null;
    stats: {
        total: number;
        validated: number;
        pending: number;
        rejected: number;
    };
    todayDate: string;
}

export default function PklJournalIndex({
    activeYear,
    application,
    journals,
    stats,
    todayDate,
}: Props) {
    const alert = useSiarisaAlert();

    // Modal Tambah / Edit Jurnal
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [editingJournal, setEditingJournal] = useState<JournalItem | null>(null);
    const [activityTextLength, setActivityTextLength] = useState(0);

    const getPlainTextLength = (html: string) =>
        html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().length;

    const journalForm = useForm({
        date: todayDate,
        location: '',
        activity: '',
    });

    const openCreateModal = () => {
        setEditingJournal(null);
        setActivityTextLength(0);
        journalForm.clearErrors();
        journalForm.setData({
            date: todayDate,
            location: '',
            activity: '',
        });
        setIsFormModalOpen(true);
    };

    const openEditModal = (jnl: JournalItem) => {
        setEditingJournal(jnl);
        setActivityTextLength(getPlainTextLength(jnl.activity));
        journalForm.clearErrors();
        journalForm.setData({
            date: jnl.date,
            location: jnl.location || '',
            activity: jnl.activity,
        });
        setIsFormModalOpen(true);
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (editingJournal) {
            journalForm.put(`/pkl/journal/${editingJournal.id}`, {
                onSuccess: () => {
                    setIsFormModalOpen(false);
                    setEditingJournal(null);
                },
            });
        } else {
            journalForm.post('/pkl/journal', {
                onSuccess: () => {
                    setIsFormModalOpen(false);
                },
            });
        }
    };

    const handleDelete = (jnl: JournalItem) => {
        alert.deleteConfirm(
            'Hapus Jurnal Kegiatan?',
            `Apakah Anda yakin ingin menghapus catatan kegiatan pada tanggal ${formatDateIndo(jnl.date)}?`,
            () => {
                router.delete(`/pkl/journal/${jnl.id}`);
            }
        );
    };

    return (
        <>
            <Head title="Jurnal Kegiatan PKL - Portal Siswa" />

            <div className="flex flex-col gap-6 p-4 md:p-6 w-full">
                {/* Header Banner Siswa */}
                <div className="relative overflow-hidden rounded-3xl bg-[#181A20] text-white p-6 md:p-8 shadow-sm border border-[#232730]">
                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#D2F442]/20 text-[#D2F442] border border-[#D2F442]/30 mb-3">
                                Tahun Ajaran {activeYear?.name || '2026/2027'}
                            </span>
                            <h1 className="text-2xl md:text-3xl font-black tracking-tight">
                                Jurnal Kegiatan PKL
                            </h1>
                            <p className="mt-1 text-xs md:text-sm text-white/70 font-medium">
                                Dokumentasikan seluruh tugas dan aktivitas pekerjaan praktik yang Anda kerjakan di tempat industri.
                            </p>

                            {application?.industry && (
                                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                                    <span className="font-extrabold text-[#D2F442]">
                                        {application.industry.name}
                                    </span>
                                    <span className="text-white/40">•</span>
                                    <span className="text-white/80">{application.industry.city || 'Mitra DUDI'}</span>
                                    <span className="text-white/40">•</span>
                                    <span className="px-2 py-0.5 rounded bg-white/10 text-white font-bold">
                                        Guru: {application.supervisor?.teacher?.user.name || 'Sedang Ditugaskan'}
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="hidden sm:flex size-16 items-center justify-center rounded-2xl bg-[#D2F442] text-[#181A20] font-black shadow-lg">
                            <FontAwesomeIcon icon={faBookOpenReader} className="size-8" />
                        </div>
                    </div>
                </div>

                {/* JIKA BELUM ADA TEMPAT PKL APPROVED */}
                {!application && (
                    <div className="bg-card rounded-3xl p-8 border border-border text-center space-y-4 shadow-xs">
                        <div className="size-14 mx-auto rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                            <FontAwesomeIcon icon={faCircleExclamation} className="size-7" />
                        </div>
                        <div className="max-w-md mx-auto">
                            <h2 className="text-lg font-black text-foreground">
                                Belum Ada Penempatan PKL Aktif
                            </h2>
                            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                                Pengisian jurnal harian hanya dapat dilakukan setelah permohonan PKL Anda disetujui oleh pihak sekolah.
                            </p>
                        </div>
                    </div>
                )}

                {application && (
                    <>
                        {/* KPI STATISTIK JURNAL */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                            <div className="bg-card rounded-2xl p-4 border border-border shadow-xs hover:border-[#D2F442] transition-colors">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="text-[11px] font-black uppercase text-muted-foreground">Total Jurnal</div>
                                    <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
                                        <FontAwesomeIcon icon={faBookOpenReader} className="size-3.5" />
                                    </div>
                                </div>
                                <div className="text-2xl font-black text-foreground mt-1.5">{stats.total}</div>
                                <div className="text-[10px] text-muted-foreground mt-0.5">Kegiatan tercatat</div>
                            </div>

                            <div className="bg-card rounded-2xl p-4 border border-border shadow-xs hover:border-[#D2F442] transition-colors">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="text-[11px] font-black uppercase text-emerald-600 dark:text-[#D2F442]">Tervalidasi</div>
                                    <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#D2F442]/20 text-foreground dark:text-[#D2F442]">
                                        <FontAwesomeIcon icon={faCircleCheck} className="size-3.5" />
                                    </div>
                                </div>
                                <div className="text-2xl font-black text-foreground mt-1.5 flex items-center gap-2">
                                    <span>{stats.validated}</span>
                                    <span className="size-2 rounded-full bg-[#D2F442]" />
                                </div>
                                <div className="text-[10px] text-muted-foreground mt-0.5">Disetujui pembimbing</div>
                            </div>

                            <div className="bg-card rounded-2xl p-4 border border-border shadow-xs hover:border-amber-500/40 transition-colors">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="text-[11px] font-black uppercase text-amber-600 dark:text-amber-400">Menunggu Validasi</div>
                                    <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                                        <FontAwesomeIcon icon={faClock} className="size-3.5" />
                                    </div>
                                </div>
                                <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1.5">{stats.pending}</div>
                                <div className="text-[10px] text-muted-foreground mt-0.5">Dalam antrean guru/DUDI</div>
                            </div>

                            <div className="bg-card rounded-2xl p-4 border border-border shadow-xs hover:border-rose-500/40 transition-colors">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="text-[11px] font-black uppercase text-rose-600 dark:text-rose-400">Perlu Revisi</div>
                                    <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
                                        <FontAwesomeIcon icon={faCircleXmark} className="size-3.5" />
                                    </div>
                                </div>
                                <div className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1.5">{stats.rejected}</div>
                                <div className="text-[10px] text-muted-foreground mt-0.5">Ditolak dengan catatan</div>
                            </div>
                        </div>

                        {/* TOMBOL AKSI & TIMELINE JURNAL */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <h2 className="text-lg font-black text-foreground">
                                    Log Aktivitas Harian
                                </h2>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    Daftar catatan pekerjaan dan bimbingan lapangan yang Anda laporkan.
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <a
                                    href={`/pkl/applications/${application.id}/logbook`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-border bg-card text-foreground font-bold text-xs hover:bg-muted transition-colors shadow-xs"
                                >
                                    <FontAwesomeIcon icon={faFilePdf} className="size-3.5 text-rose-500" />
                                    <span>Cetak Logbook (PDF)</span>
                                </a>
                                <button
                                    type="button"
                                    onClick={openCreateModal}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#181A20] text-[#D2F442] font-black text-xs hover:bg-[#202229] transition-all shadow-xs cursor-pointer"
                                >
                                    <FontAwesomeIcon icon={faPlus} className="size-3" />
                                    <span>Tulis Jurnal Baru</span>
                                </button>
                            </div>
                        </div>

                        {/* TABEL JURNAL KEGIATAN HARIAN */}
                        <div className="bg-card rounded-3xl border border-border shadow-xs overflow-hidden">
                            {!journals?.data || journals.data.length === 0 ? (
                                <div className="p-12 text-center text-muted-foreground">
                                    <FontAwesomeIcon icon={faBookOpenReader} className="size-10 text-muted-foreground/40 mb-3" />
                                    <p className="font-bold text-sm text-foreground">Belum ada catatan jurnal kegiatan.</p>
                                    <p className="text-xs mt-1 text-muted-foreground">
                                        Klik tombol "Tulis Jurnal Baru" di atas untuk mencatat kegiatan PKL pertama Anda.
                                    </p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b border-border bg-muted/40 text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                                                <th className="px-5 py-3.5 w-12 text-center">No</th>
                                                <th className="px-5 py-3.5 min-w-[180px]">Tanggal &amp; Lokasi</th>
                                                <th className="px-5 py-3.5 min-w-[300px]">Rincian Kegiatan</th>
                                                <th className="px-5 py-3.5 min-w-[170px]">Status &amp; Catatan</th>
                                                <th className="px-5 py-3.5 text-right min-w-[150px]">Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border text-xs">
                                            {journals.data.map((jnl, idx) => (
                                                <tr key={jnl.id} className="hover:bg-muted/20 transition-colors align-top">
                                                    <td className="px-5 py-4 text-center font-bold text-muted-foreground">
                                                        {(journals.from ?? 1) + idx}
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <div className="flex items-start gap-2.5">
                                                            <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#181A20] text-[#D2F442] mt-0.5">
                                                                <FontAwesomeIcon icon={faCalendarDays} className="size-3.5" />
                                                            </div>
                                                            <div>
                                                                <div className="font-extrabold text-sm text-foreground">
                                                                    {formatDateIndo(jnl.date)}
                                                                </div>
                                                                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-0.5">
                                                                    <FontAwesomeIcon icon={faLocationDot} className="size-2.5" />
                                                                    <span>{jnl.location || 'Lokasi PKL'}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <RichTextContent
                                                            content={jnl.activity}
                                                            className="text-xs md:text-sm text-foreground/90 font-medium"
                                                        />
                                                        {jnl.status === 'rejected' && jnl.rejection_reason && (
                                                            <div className="mt-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-[11px]">
                                                                <div className="flex items-center gap-1.5 font-black text-rose-600 dark:text-rose-400 mb-0.5">
                                                                    <FontAwesomeIcon icon={faCircleExclamation} className="size-3" />
                                                                    <span>Catatan Revisi Pembimbing:</span>
                                                                </div>
                                                                <div className="font-semibold text-foreground leading-relaxed">
                                                                    <RichTextContent content={jnl.rejection_reason} />
                                                                </div>
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <div className="space-y-1.5">
                                                            {jnl.status === 'validated' && (
                                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-[#D2F442]/20 text-[#181A20] dark:text-[#D2F442]">
                                                                    <FontAwesomeIcon icon={faCircleCheck} className="size-3 text-emerald-600 dark:text-[#D2F442]" />
                                                                    <span>TERVALIDASI</span>
                                                                </span>
                                                            )}
                                                            {jnl.status === 'pending' && (
                                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-amber-500/15 text-amber-600 dark:text-amber-400">
                                                                    <FontAwesomeIcon icon={faClock} className="size-3" />
                                                                    <span>MENUNGGU</span>
                                                                </span>
                                                            )}
                                                            {jnl.status === 'rejected' && (
                                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-rose-500/15 text-rose-600 dark:text-rose-400">
                                                                    <FontAwesomeIcon icon={faCircleXmark} className="size-3" />
                                                                    <span>PERLU REVISI</span>
                                                                </span>
                                                            )}
                                                            {jnl.status === 'validated' && (
                                                                <div className="text-[11px] text-muted-foreground flex items-center gap-1 font-semibold">
                                                                    <FontAwesomeIcon icon={faLock} className="size-2.5" />
                                                                    <span>Disahkan &amp; dikunci</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-5 py-4 text-right">
                                                        {jnl.status === 'validated' ? (
                                                            <span className="text-[11px] text-muted-foreground font-semibold">-</span>
                                                        ) : (
                                                            <div className="inline-flex items-center justify-end gap-1.5">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openEditModal(jnl)}
                                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border text-xs font-bold text-foreground hover:bg-muted/40 transition-colors cursor-pointer"
                                                                >
                                                                    <FontAwesomeIcon icon={faPenToSquare} className="size-3" />
                                                                    <span>{jnl.status === 'rejected' ? 'Revisi' : 'Edit'}</span>
                                                                </button>

                                                                {jnl.status === 'pending' && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleDelete(jnl)}
                                                                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-rose-500/30 text-xs font-bold text-rose-500 hover:bg-rose-500 hover:text-white transition-colors cursor-pointer"
                                                                        title="Hapus Jurnal"
                                                                    >
                                                                        <FontAwesomeIcon icon={faTrash} className="size-3" />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        {/* Pagination */}
                        {journals && journals.last_page > 1 && (
                            <div className="p-4 bg-card rounded-2xl border border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
                                <div>
                                    Menampilkan {journals.from ?? 0} s/d {journals.to ?? 0} dari {journals.total} jurnal
                                </div>
                                <div className="flex items-center gap-1">
                                    {journals.links.map((link, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => link.url && router.visit(link.url)}
                                            disabled={!link.url}
                                            className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer ${link.active
                                                    ? 'bg-[#181A20] text-[#D2F442]'
                                                    : 'hover:bg-muted/40 text-muted-foreground'
                                                } ${!link.url ? 'opacity-40 cursor-not-allowed' : ''}`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* MODAL FORM TAMBAH / EDIT JURNAL */}
            <Dialog open={isFormModalOpen} onOpenChange={setIsFormModalOpen}>
                <DialogContent className="sm:max-w-2xl rounded-3xl bg-card p-6 border border-border shadow-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-black text-foreground">
                            {editingJournal ? (editingJournal.status === 'rejected' ? 'Revisi Jurnal Kegiatan' : 'Perbarui Jurnal Kegiatan') : 'Tulis Jurnal Kegiatan PKL'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                            Rincikan pekerjaan, tugas teknis, dan pembelajaran yang Anda laksanakan pada hari ini.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleFormSubmit} className="space-y-4 mt-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <Label htmlFor="jnl_date" className="text-xs font-bold text-foreground">
                                    Tanggal Kegiatan <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                    id="jnl_date"
                                    type="date"
                                    value={journalForm.data.date}
                                    onChange={(e) => journalForm.setData('date', e.target.value)}
                                    className="mt-1.5 rounded-xl border-border bg-background text-xs font-semibold"
                                    required
                                />
                                {journalForm.errors.date && (
                                    <p className="mt-1 text-xs text-rose-500 font-bold">{journalForm.errors.date}</p>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="jnl_location" className="text-xs font-bold text-foreground">
                                    Divisi / Lokasi Penugasan
                                </Label>
                                <Input
                                    id="jnl_location"
                                    type="text"
                                    placeholder="Contoh: Divisi IT & Desain"
                                    value={journalForm.data.location}
                                    onChange={(e) => journalForm.setData('location', e.target.value)}
                                    className="mt-1.5 rounded-xl border-border bg-background text-xs font-semibold"
                                />
                                {journalForm.errors.location && (
                                    <p className="mt-1 text-xs text-rose-500 font-bold">{journalForm.errors.location}</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <Label className="text-xs font-bold text-foreground mb-1.5 block">
                                Rincian Aktivitas &amp; Kegiatan <span className="text-rose-500">*</span>
                            </Label>
                            <RichTextEditor
                                value={journalForm.data.activity}
                                onChange={(html, textLen) => {
                                    journalForm.setData('activity', html);
                                    setActivityTextLength(textLen ?? getPlainTextLength(html));
                                }}
                                placeholder="Jelaskan secara runtut pekerjaan yang dikerjakan, software/alat yang dipakai, dan hasil yang dicapai..."
                            />
                            {journalForm.errors.activity && (
                                <p className="mt-1 text-xs text-rose-500 font-bold">{journalForm.errors.activity}</p>
                            )}
                            <div className="flex justify-between items-center text-[11px] text-muted-foreground mt-1">
                                <span>Minimal 10 karakter (mendukung format daftar &amp; tebal/miring)</span>
                                <span>{activityTextLength} karakter</span>
                            </div>
                        </div>

                        <DialogFooter className="pt-3 gap-2 sm:gap-0">
                            <button
                                type="button"
                                onClick={() => setIsFormModalOpen(false)}
                                className="rounded-xl border border-border px-4 py-2 text-xs font-bold text-muted-foreground hover:bg-muted/40 transition-colors cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={journalForm.processing}
                                className="rounded-xl bg-[#181A20] px-5 py-2 text-xs font-extrabold text-[#D2F442] hover:bg-[#202229] transition-colors cursor-pointer"
                            >
                                {journalForm.processing ? 'Menyimpan...' : (editingJournal ? 'Kirim Revisi' : 'Simpan Jurnal')}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
