import { Head, router } from '@inertiajs/react';
import {
    faBullhorn,
    faCheckCircle,
    faClock,
    faDownload,
    faMagnifyingGlass,
    faRotateRight,
    faTimesCircle,
    faUserGraduate,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useState } from 'react';
import { Input } from '@/components/ui/input';

interface Major {
    id: number;
    name: string;
    code: string;
}

interface Wave {
    id: number;
    name: string;
}

interface AnnouncementItem {
    id: number;
    full_name: string;
    nisn: string | null;
    origin_school: string | null;
    status: string;
    rejection_notes: string | null;
    wave: Wave | null;
    major_choice_1: Major | null;
    major_choice_2: Major | null;
}

interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

interface Props {
    activeWave: Wave | null;
    myApplication: AnnouncementItem | null;
    announcements: Paginated<AnnouncementItem>;
    filters: { search?: string };
}

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
    registered:      { label: 'Draft / Terdaftar', cls: 'bg-blue-500/15 text-blue-500 border-blue-500/30' },
    verified:        { label: 'Menunggu Verifikasi', cls: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30' },
    revision_needed: { label: 'Perlu Revisi', cls: 'bg-orange-500/15 text-orange-400 border-orange-500/30' },
    accepted:        { label: 'DITERIMA', cls: 'bg-[#D2F442]/20 text-foreground dark:text-[#D2F442] border-[#D2F442]/40' },
    rejected:        { label: 'TIDAK DITERIMA', cls: 'bg-[#FF6B4A]/15 text-[#FF6B4A] border-[#FF6B4A]/30' },
    re_registered:   { label: 'SUDAH DAFTAR ULANG', cls: 'bg-teal-500/15 text-teal-400 border-teal-500/30' },
};

export default function PpdbResultsIndex({ activeWave, myApplication, announcements, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/ppdb/results', { search }, { preserveState: true, replace: true });
    };

    const handleReset = () => {
        setSearch('');
        router.get('/ppdb/results', {}, { preserveState: false });
    };

    return (
        <>
            <Head title="Pengumuman Hasil Seleksi PPDB - SIARISA" />

            <div className="flex flex-col gap-6 p-4 md:p-8 max-w-7xl mx-auto w-full bg-background min-h-screen">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-2xl bg-[#181A20] text-white">
                                <FontAwesomeIcon icon={faBullhorn} className="size-4 text-[#D2F442]" />
                            </div>
                            <h1 className="text-2xl font-black tracking-tight text-foreground">
                                Pengumuman Hasil Seleksi PPDB
                            </h1>
                        </div>
                        <p className="text-xs md:text-sm text-muted-foreground mt-1.5">
                            {activeWave ? activeWave.name : 'Daftar calon peserta didik yang dinyatakan lulus seleksi.'}
                        </p>
                    </div>
                </div>

                {/* Personal Status Card (for logged-in applicant) */}
                {myApplication && (
                    <div className="rounded-3xl border border-border bg-card p-6 shadow-xs">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="space-y-1">
                                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                    Status Seleksi Anda
                                </p>
                                <h2 className="text-xl font-black text-foreground">{myApplication.full_name}</h2>
                                <p className="text-xs text-muted-foreground">
                                    NISN: {myApplication.nisn ?? '-'} &bull; Pilihan 1:{' '}
                                    <span className="font-bold text-foreground">
                                        {myApplication.major_choice_1?.name ?? '-'}
                                    </span>
                                </p>
                                {myApplication.rejection_notes && (
                                    <p className="text-xs text-orange-400 mt-1">
                                        Catatan Panitia: {myApplication.rejection_notes}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                                <span
                                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-black ${
                                        STATUS_BADGE[myApplication.status]?.cls ?? 'bg-muted text-foreground border-border'
                                    }`}
                                >
                                    <FontAwesomeIcon
                                        icon={
                                            myApplication.status === 'accepted' || myApplication.status === 're_registered'
                                                ? faCheckCircle
                                                : myApplication.status === 'rejected'
                                                    ? faTimesCircle
                                                    : faClock
                                        }
                                        className="size-3.5"
                                    />
                                    <span>{STATUS_BADGE[myApplication.status]?.label ?? myApplication.status}</span>
                                </span>

                                <a
                                    href="/ppdb/apply/proof"
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#181A20] hover:bg-black px-4 py-2 text-xs font-extrabold text-white transition-colors"
                                >
                                    <FontAwesomeIcon icon={faDownload} className="size-3.5 text-[#D2F442]" />
                                    <span>Unduh Bukti Pendaftaran</span>
                                </a>
                            </div>
                        </div>
                    </div>
                )}

                {/* Search Bar */}
                <form
                    onSubmit={handleSearch}
                    className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-card border border-border p-3 rounded-2xl shadow-xs"
                >
                    <div className="relative flex-1">
                        <FontAwesomeIcon
                            icon={faMagnifyingGlass}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground"
                        />
                        <Input
                            placeholder="Cari nama peserta atau NISN..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9 text-xs h-9 rounded-xl border-border bg-background"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="submit"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#181A20] hover:bg-black px-4 h-9 text-xs font-extrabold text-white transition-colors cursor-pointer"
                        >
                            <span>Cari Peserta</span>
                        </button>
                        <button
                            type="button"
                            onClick={handleReset}
                            title="Reset"
                            className="inline-flex items-center justify-center rounded-xl border border-border bg-background hover:bg-muted px-3 h-9 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        >
                            <FontAwesomeIcon icon={faRotateRight} className="size-3.5" />
                        </button>
                    </div>
                </form>

                {/* Announcements Table */}
                <div className="rounded-3xl border border-border bg-card shadow-xs overflow-hidden">
                    {announcements.data.length === 0 ? (
                        <div className="p-12 text-center">
                            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-background text-muted-foreground mb-3">
                                <FontAwesomeIcon icon={faUserGraduate} className="size-5" />
                            </div>
                            <p className="text-sm font-bold text-foreground">Belum Ada Pengumuman Kelulusan</p>
                            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                                Hasil seleksi peserta didik baru akan tampil di sini setelah ditetapkan oleh panitia.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-background text-xs font-bold text-muted-foreground uppercase tracking-wider border-b border-border">
                                    <tr>
                                        <th className="px-6 py-4">Nama Peserta</th>
                                        <th className="px-6 py-4">NISN</th>
                                        <th className="px-6 py-4">Asal Sekolah</th>
                                        <th className="px-6 py-4">Jurusan Diterima</th>
                                        <th className="px-6 py-4 text-center">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {announcements.data.map((item) => {
                                        const st = STATUS_BADGE[item.status] ?? {
                                            label: item.status,
                                            cls: 'bg-muted text-foreground border-border',
                                        };
                                        return (
                                            <tr key={item.id} className="hover:bg-background/60 transition-colors">
                                                <td className="px-6 py-4 font-extrabold text-foreground">
                                                    {item.full_name}
                                                </td>
                                                <td className="px-6 py-4 text-xs font-mono text-muted-foreground">
                                                    {item.nisn ?? '-'}
                                                </td>
                                                <td className="px-6 py-4 text-xs text-muted-foreground">
                                                    {item.origin_school ?? '-'}
                                                </td>
                                                <td className="px-6 py-4 text-xs font-bold text-foreground">
                                                    {item.major_choice_1?.name ?? '-'}
                                                </td>
                                                <td className="px-6 py-4 text-center whitespace-nowrap">
                                                    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${st.cls}`}>
                                                        {st.label}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {announcements.last_page > 1 && (
                        <div className="border-t border-border px-6 py-3 flex items-center justify-between bg-background/40">
                            <p className="text-xs text-muted-foreground">
                                Menampilkan {announcements.from}–{announcements.to} dari {announcements.total} peserta
                            </p>
                            <div className="flex gap-1.5">
                                {Array.from({ length: announcements.last_page }, (_, i) => i + 1).map((page) => (
                                    <button
                                        key={page}
                                        type="button"
                                        onClick={() => router.get('/ppdb/results', { ...filters, page }, { preserveState: true })}
                                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                                            page === announcements.current_page
                                                ? 'bg-[#181A20] text-[#D2F442]'
                                                : 'bg-background text-muted-foreground hover:text-foreground border border-border'
                                        }`}
                                    >
                                        {page}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
