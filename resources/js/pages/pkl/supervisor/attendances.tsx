import { Head, router } from '@inertiajs/react';
import {
    faCalendarCheck,
    faCamera,
    faCheck,
    faCircleCheck,
    faCircleXmark,
    faClock,
    faFilter,
    faLocationDot,
    faMagnifyingGlass,
    faRotateRight,
    faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { formatDateIndo } from '@/lib/utils';

interface AttendanceRow {
    id: number;
    date: string;
    status: string;
    check_in: string | null;
    check_out: string | null;
    check_in_distance_m: number | null;
    check_out_distance_m: number | null;
    check_in_photo: string | null;
    check_out_photo: string | null;
    note: string | null;
    validation_status: 'pending' | 'approved' | 'rejected';
    validation_notes: string | null;
    pkl_application: {
        id: number;
        student: {
            nis: string;
            user: { name: string };
            classroom?: { name: string } | null;
            major?: { code: string } | null;
        };
        industry: {
            name: string;
            radius_meters?: number | null;
        };
    };
}

interface Props {
    attendances: {
        data: AttendanceRow[];
        current_page: number;
        last_page: number;
        total: number;
        from: number | null;
        to: number | null;
    };
    activeYear?: { name: string } | null;
    mode: 'teacher' | 'industry';
    filters: { validation_status?: string; search?: string };
}

const VALIDATION_BADGE: Record<string, { label: string; cls: string }> = {
    pending:  { label: 'Menunggu',  cls: 'bg-amber-500/15 text-amber-500 border-amber-500/30' },
    approved: { label: 'Disetujui', cls: 'bg-[#D2F442]/20 text-foreground dark:text-[#D2F442] border-[#D2F442]/40' },
    rejected: { label: 'Ditolak',   cls: 'bg-[#FF6B4A]/15 text-[#FF6B4A] border-[#FF6B4A]/30' },
};

export default function SupervisorAttendancesIndex({ attendances, activeYear, mode, filters }: Props) {
    const baseUrl = mode === 'industry' ? '/pkl/industry/attendances' : '/pkl/supervisor/attendances';
    const [search, setSearch] = useState(filters.search ?? '');
    const [validationStatus, setValidationStatus] = useState(filters.validation_status ?? '');
    const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string | null>(null);

    const applyFilter = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(baseUrl, { search, validation_status: validationStatus }, { preserveState: true, replace: true });
    };

    const resetFilter = () => {
        setSearch('');
        setValidationStatus('');
        router.get(baseUrl, {}, { preserveState: false });
    };

    const handleValidate = (attId: number, status: 'approved' | 'rejected') => {
        router.put(`/pkl/supervisor/attendances/${attId}/validate`, {
            validation_status: status,
        }, { preserveScroll: true });
    };

    return (
        <>
            <Head title="Validasi Presensi PKL - SIARISA" />

            <div className="flex flex-col gap-6 p-4 md:p-8 max-w-7xl mx-auto w-full bg-background min-h-screen">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-2xl bg-[#181A20] text-[#D2F442]">
                                <FontAwesomeIcon icon={faCalendarCheck} className="size-4" />
                            </div>
                            <h1 className="text-2xl font-black tracking-tight text-foreground">
                                Validasi Presensi Siswa PKL
                            </h1>
                        </div>
                        <p className="text-xs md:text-sm text-muted-foreground mt-1.5">
                            Verifikasi kehadiran siswa berdasarkan bukti foto selfie dan jarak lokasi GPS DUDI.
                        </p>
                    </div>
                    <span className="px-3.5 py-1.5 rounded-2xl bg-card border border-border text-xs font-black text-foreground shadow-xs w-fit">
                        Tahun Ajaran: {activeYear?.name || '2026/2027'}
                    </span>
                </div>

                {/* Filter Bar */}
                <form
                    onSubmit={applyFilter}
                    className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-card border border-border p-3 rounded-2xl shadow-xs"
                >
                    <div className="relative flex-1">
                        <FontAwesomeIcon
                            icon={faMagnifyingGlass}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground"
                        />
                        <Input
                            placeholder="Cari nama siswa..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9 text-xs h-9 rounded-xl border-border bg-background"
                        />
                    </div>
                    <select
                        value={validationStatus}
                        onChange={(e) => setValidationStatus(e.target.value)}
                        className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground"
                    >
                        <option value="">Semua Status Validasi</option>
                        <option value="pending">Menunggu</option>
                        <option value="approved">Disetujui</option>
                        <option value="rejected">Ditolak</option>
                    </select>
                    <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#181A20] hover:bg-black px-4 h-9 text-xs font-extrabold text-white transition-colors cursor-pointer"
                    >
                        <FontAwesomeIcon icon={faFilter} className="size-3 text-[#D2F442]" />
                        <span>Filter</span>
                    </button>
                    <button
                        type="button"
                        onClick={resetFilter}
                        className="inline-flex items-center justify-center rounded-xl border border-border bg-background hover:bg-muted px-3 h-9 text-xs font-bold text-muted-foreground cursor-pointer"
                    >
                        <FontAwesomeIcon icon={faRotateRight} className="size-3.5" />
                    </button>
                </form>

                {/* Table */}
                <div className="rounded-3xl border border-border bg-card shadow-xs overflow-hidden">
                    {attendances.data.length === 0 ? (
                        <div className="p-12 text-center">
                            <FontAwesomeIcon icon={faCalendarCheck} className="size-8 text-muted-foreground mb-3" />
                            <p className="text-sm font-bold text-foreground">Belum Ada Data Presensi</p>
                            <p className="text-xs text-muted-foreground mt-1">Data presensi siswa akan tampil di sini.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-background text-xs font-bold text-muted-foreground uppercase tracking-wider border-b border-border">
                                    <tr>
                                        <th className="px-5 py-4">Tanggal</th>
                                        <th className="px-5 py-4">Siswa & DUDI</th>
                                        <th className="px-5 py-4">Jam Masuk / Pulang</th>
                                        <th className="px-5 py-4 text-center">Lokasi & Selfie</th>
                                        <th className="px-5 py-4 text-center">Validasi</th>
                                        <th className="px-5 py-4 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {attendances.data.map((att) => {
                                        const vb = VALIDATION_BADGE[att.validation_status] ?? VALIDATION_BADGE.pending;
                                        return (
                                            <tr key={att.id} className="hover:bg-background/60 transition-colors">
                                                <td className="px-5 py-4 text-xs font-bold text-foreground whitespace-nowrap">
                                                    {formatDateIndo(att.date)}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="font-extrabold text-foreground">
                                                        {att.pkl_application.student.user.name}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground mt-0.5">
                                                        {att.pkl_application.industry.name}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4 text-xs font-mono">
                                                    <div>Masuk: <strong>{att.check_in ?? '-'}</strong></div>
                                                    <div className="text-muted-foreground">Pulang: {att.check_out ?? '-'}</div>
                                                </td>
                                                <td className="px-5 py-4 text-center">
                                                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                                                        {att.check_in_distance_m !== null && (
                                                            <span className="inline-flex items-center gap-1 rounded-lg bg-background px-2 py-1 text-[11px] font-bold border border-border">
                                                                <FontAwesomeIcon icon={faLocationDot} className="size-3 text-emerald-500" />
                                                                {att.check_in_distance_m} m
                                                            </span>
                                                        )}
                                                        {att.check_in_photo && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setPreviewPhotoUrl(`/pkl/attendance/${att.id}/photo/check_in`)}
                                                                className="inline-flex items-center gap-1 rounded-lg bg-[#181A20] text-[#D2F442] px-2.5 py-1 text-[11px] font-bold cursor-pointer"
                                                            >
                                                                <FontAwesomeIcon icon={faCamera} className="size-3" />
                                                                Selfie Masuk
                                                            </button>
                                                        )}
                                                        {att.check_out_photo && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setPreviewPhotoUrl(`/pkl/attendance/${att.id}/photo/check_out`)}
                                                                className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-[11px] font-bold cursor-pointer"
                                                            >
                                                                <FontAwesomeIcon icon={faCamera} className="size-3" />
                                                                Selfie Pulang
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4 text-center whitespace-nowrap">
                                                    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${vb.cls}`}>
                                                        {vb.label}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4 text-right whitespace-nowrap">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleValidate(att.id, 'approved')}
                                                            title="Setujui Presensi"
                                                            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                                                        >
                                                            <FontAwesomeIcon icon={faCheck} className="size-3" />
                                                            <span>Setujui</span>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleValidate(att.id, 'rejected')}
                                                            title="Tolak Presensi"
                                                            className="inline-flex items-center gap-1 rounded-xl bg-[#FF6B4A] hover:bg-[#e55a3b] px-2.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                                                        >
                                                            <FontAwesomeIcon icon={faXmark} className="size-3" />
                                                            <span>Tolak</span>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <Dialog open={previewPhotoUrl !== null} onOpenChange={() => setPreviewPhotoUrl(null)}>
                <DialogContent className="sm:max-w-md rounded-3xl">
                    <DialogHeader>
                        <DialogTitle className="text-base font-black">Bukti Foto Selfie Presensi</DialogTitle>
                    </DialogHeader>
                    {previewPhotoUrl && (
                        <img
                            src={previewPhotoUrl}
                            alt="Bukti Selfie Presensi"
                            className="w-full rounded-2xl border border-border object-cover max-h-[420px]"
                        />
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
