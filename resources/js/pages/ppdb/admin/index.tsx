import { Head, Link, router } from '@inertiajs/react';
import {
    faCircleCheck,
    faCircleXmark,
    faClipboardList,
    faEye,
    faFileExcel,
    faFilter,
    faMagnifyingGlass,
    faPaperPlane,
    faRotateRight,
    faUserGraduate,
    faUsers,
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
interface Applicant {
    id: number;
    full_name: string;
    nisn: string | null;
    status: string;
    submitted_at: string | null;
    registered_at: string | null;
    wave: Wave | null;
    major_choice_1: Major | null;
    major_choice_2: Major | null;
    documents: { status: string }[];
    student: { id: number; nis: string } | null;
}
interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
}
interface Stats {
    total: number;
    submitted: number;
    accepted: number;
    rejected: number;
    re_registered: number;
}

interface Props {
    applicants: Paginated<Applicant>;
    waves: Wave[];
    stats: Stats;
    filters: { search?: string; status?: string; wave_id?: string };
}

const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
    registered: {
        label: 'Terdaftar',
        cls: 'bg-blue-500/15 text-blue-500 border-blue-500/30',
    },
    verified: {
        label: 'Menunggu Review',
        cls: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
    },
    revision_needed: {
        label: 'Perlu Revisi',
        cls: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
    },
    accepted: {
        label: 'Diterima',
        cls: 'bg-[#D2F442]/20 text-foreground dark:text-[#D2F442] border-[#D2F442]/40',
    },
    rejected: {
        label: 'Ditolak',
        cls: 'bg-[#FF6B4A]/15 text-[#FF6B4A] border-[#FF6B4A]/30',
    },
    re_registered: {
        label: 'Daftar Ulang',
        cls: 'bg-teal-500/15 text-teal-400 border-teal-500/30',
    },
};

export default function PpdbAdminIndex({
    applicants,
    waves,
    stats,
    filters,
}: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [waveId, setWaveId] = useState(filters.wave_id ?? '');

    const applyFilter = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            '/ppdb/admin',
            { search, status, wave_id: waveId },
            { preserveState: true, replace: true },
        );
    };

    const resetFilter = () => {
        setSearch('');
        setStatus('');
        setWaveId('');
        router.get('/ppdb/admin', {}, { preserveState: false });
    };

    const kpi = [
        {
            label: 'Total Pendaftar',
            value: stats.total,
            cls: 'text-foreground',
            border: 'border-border',
            icon: faUsers,
            iconBg: 'bg-muted text-foreground',
        },
        {
            label: 'Sudah Submit',
            value: stats.submitted,
            cls: 'text-indigo-400',
            border: 'border-indigo-500/20',
            icon: faPaperPlane,
            iconBg: 'bg-indigo-500/15 text-indigo-400',
        },
        {
            label: 'Diterima',
            value: stats.accepted,
            cls: 'text-foreground dark:text-[#D2F442]',
            border: 'border-[#D2F442]/30',
            icon: faCircleCheck,
            iconBg: 'bg-[#D2F442]/20 text-foreground dark:text-[#D2F442]',
        },
        {
            label: 'Ditolak',
            value: stats.rejected,
            cls: 'text-[#FF6B4A]',
            border: 'border-[#FF6B4A]/20',
            icon: faCircleXmark,
            iconBg: 'bg-[#FF6B4A]/15 text-[#FF6B4A]',
        },
        {
            label: 'Daftar Ulang',
            value: stats.re_registered,
            cls: 'text-teal-400',
            border: 'border-teal-500/20',
            icon: faUserGraduate,
            iconBg: 'bg-teal-500/15 text-teal-400',
        },
    ];

    return (
        <>
            <Head title="Daftar Pendaftar PPDB - SIARISA" />

            <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 bg-background p-4 md:p-8">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-2xl bg-[#181A20] text-white">
                                <FontAwesomeIcon
                                    icon={faClipboardList}
                                    className="size-4 text-[#D2F442]"
                                />
                            </div>
                            <h1 className="text-2xl font-black tracking-tight text-foreground">
                                Daftar Pendaftar PPDB
                            </h1>
                        </div>
                        <p className="mt-1.5 text-xs text-muted-foreground md:text-sm">
                            Verifikasi berkas calon siswa, tetapkan hasil
                            seleksi, dan pantau daftar ulang mandiri.
                        </p>
                    </div>

                    <a
                        href={`/ppdb/admin/export/excel?search=${encodeURIComponent(search)}&status=${status}&wave_id=${waveId}`}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition-colors hover:bg-emerald-700"
                    >
                        <FontAwesomeIcon
                            icon={faFileExcel}
                            className="size-3.5"
                        />
                        <span>Export Excel</span>
                    </a>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {kpi.map((k) => (
                        <div
                            key={k.label}
                            className={`rounded-2xl border ${k.border} bg-card p-4 shadow-xs transition-colors hover:border-[#D2F442]`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                    {k.label}
                                </p>
                                <div
                                    className={`flex size-8 shrink-0 items-center justify-center rounded-xl ${k.iconBg}`}
                                >
                                    <FontAwesomeIcon
                                        icon={k.icon}
                                        className="size-3.5"
                                    />
                                </div>
                            </div>
                            <p className={`mt-2 text-3xl font-black ${k.cls}`}>
                                {k.value}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Filter & Search Bar */}
                <form
                    onSubmit={applyFilter}
                    className="flex flex-col items-stretch justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-xs lg:flex-row lg:items-center"
                >
                    <div className="relative flex-1">
                        <FontAwesomeIcon
                            icon={faMagnifyingGlass}
                            className="absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-muted-foreground"
                        />
                        <Input
                            placeholder="Cari nama calon siswa atau NISN..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="h-9 rounded-xl border-border bg-background pl-9 text-xs"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                        <select
                            value={waveId}
                            onChange={(e) => setWaveId(e.target.value)}
                            className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                        >
                            <option value="">Semua Gelombang</option>
                            {waves.map((w) => (
                                <option key={w.id} value={w.id}>
                                    {w.name}
                                </option>
                            ))}
                        </select>

                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                        >
                            <option value="">Semua Status</option>
                            {Object.entries(STATUS_LABEL).map(([k, v]) => (
                                <option key={k} value={k}>
                                    {v.label}
                                </option>
                            ))}
                        </select>

                        <button
                            type="submit"
                            className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#181A20] px-4 text-xs font-extrabold text-white transition-colors hover:bg-black"
                        >
                            <FontAwesomeIcon
                                icon={faFilter}
                                className="size-3 text-[#D2F442]"
                            />
                            <span>Filter</span>
                        </button>

                        <button
                            type="button"
                            onClick={resetFilter}
                            title="Reset Filter"
                            className="inline-flex h-9 cursor-pointer items-center justify-center rounded-xl border border-border bg-background px-3 text-xs font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                            <FontAwesomeIcon
                                icon={faRotateRight}
                                className="size-3.5"
                            />
                        </button>
                    </div>
                </form>

                {/* Data Table */}
                <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
                    {applicants.data.length === 0 ? (
                        <div className="p-12 text-center">
                            <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-background text-muted-foreground">
                                <FontAwesomeIcon
                                    icon={faUsers}
                                    className="size-5"
                                />
                            </div>
                            <p className="text-sm font-bold text-foreground">
                                Tidak Ada Data Pendaftar
                            </p>
                            <p className="mx-auto mt-1 max-w-sm text-xs text-muted-foreground">
                                Belum ada calon siswa yang mendaftar atau sesuai
                                dengan filter yang dipilih.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-border bg-background text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                    <tr>
                                        <th className="px-6 py-4">
                                            Nama & NISN
                                        </th>
                                        <th className="px-6 py-4">Gelombang</th>
                                        <th className="px-6 py-4">
                                            Pilihan Jurusan
                                        </th>
                                        <th className="px-6 py-4 text-center">
                                            Dokumen
                                        </th>
                                        <th className="px-6 py-4 text-center">
                                            Status
                                        </th>
                                        <th className="px-6 py-4 text-right">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {applicants.data.map((a) => {
                                        const st = STATUS_LABEL[a.status] ?? {
                                            label: a.status,
                                            cls: 'bg-muted text-foreground border-border',
                                        };
                                        const docCount = a.documents.length;
                                        const docOk = a.documents.filter(
                                            (d) => d.status === 'accepted',
                                        ).length;
                                        return (
                                            <tr
                                                key={a.id}
                                                className="transition-colors hover:bg-background/60"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="font-extrabold text-foreground">
                                                        {a.full_name}
                                                    </div>
                                                    <div className="mt-0.5 text-xs text-muted-foreground">
                                                        NISN: {a.nisn ?? '-'}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-xs font-medium whitespace-nowrap text-muted-foreground">
                                                    {a.wave?.name ?? '-'}
                                                </td>
                                                <td className="px-6 py-4 text-xs">
                                                    <div className="font-bold text-foreground">
                                                        1.{' '}
                                                        {a.major_choice_1
                                                            ?.name ?? '-'}
                                                    </div>
                                                    {a.major_choice_2 && (
                                                        <div className="mt-0.5 text-muted-foreground">
                                                            2.{' '}
                                                            {
                                                                a.major_choice_2
                                                                    .name
                                                            }
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-center whitespace-nowrap">
                                                    <span
                                                        className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-bold ${
                                                            docOk ===
                                                                docCount &&
                                                            docCount > 0
                                                                ? 'border-green-500/30 bg-green-500/15 text-green-400'
                                                                : 'border-orange-500/30 bg-orange-500/15 text-orange-400'
                                                        }`}
                                                    >
                                                        {docOk}/{docCount}{' '}
                                                        Disetujui
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-center whitespace-nowrap">
                                                    <span
                                                        className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${st.cls}`}
                                                    >
                                                        {st.label}
                                                    </span>
                                                    {a.student && (
                                                        <div className="mt-1 text-xs font-semibold text-teal-400">
                                                            NIS: {a.student.nis}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-right whitespace-nowrap">
                                                    <div className="inline-flex items-center gap-2">
                                                        <Link
                                                            href={`/ppdb/admin/${a.id}`}
                                                            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground transition-colors hover:bg-muted"
                                                        >
                                                            <FontAwesomeIcon
                                                                icon={faEye}
                                                                className="size-3.5"
                                                            />
                                                            <span>Detail</span>
                                                        </Link>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination */}
                    {applicants.last_page > 1 && (
                        <div className="flex items-center justify-between border-t border-border bg-background/40 px-6 py-3">
                            <p className="text-xs text-muted-foreground">
                                Menampilkan {applicants.from}–{applicants.to}{' '}
                                dari {applicants.total} data
                            </p>
                            <div className="flex gap-1.5">
                                {Array.from(
                                    { length: applicants.last_page },
                                    (_, i) => i + 1,
                                ).map((page) => (
                                    <button
                                        key={page}
                                        type="button"
                                        onClick={() =>
                                            router.get(
                                                '/ppdb/admin',
                                                { ...filters, page },
                                                { preserveState: true },
                                            )
                                        }
                                        className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                                            page === applicants.current_page
                                                ? 'bg-[#181A20] text-[#D2F442]'
                                                : 'border border-border bg-background text-muted-foreground hover:text-foreground'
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
