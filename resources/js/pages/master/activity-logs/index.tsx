import { Head, router } from '@inertiajs/react';
import {
    faClockRotateLeft,
    faFilter,
    faMagnifyingGlass,
    faRotateRight,
    faUser,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { formatDateIndo } from '@/lib/utils';

interface ActivityItem {
    id: number;
    log_name: string | null;
    description: string;
    subject_type: string | null;
    subject_id: number | null;
    event: string | null;
    properties: Record<string, unknown>;
    created_at: string;
    causer?: { id: number; name: string; email: string } | null;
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
    logs: Paginated<ActivityItem>;
    logNames: string[];
    filters: { search?: string; event?: string; log_name?: string };
}

const EVENT_BADGE: Record<string, string> = {
    created: 'bg-[#D2F442]/20 text-foreground dark:text-[#D2F442] border-[#D2F442]/40',
    updated: 'bg-blue-500/15 text-blue-500 border-blue-500/30',
    deleted: 'bg-[#FF6B4A]/15 text-[#FF6B4A] border-[#FF6B4A]/30',
};

export default function ActivityLogsIndex({ logs, logNames, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [event, setEvent] = useState(filters.event ?? '');
    const [logName, setLogName] = useState(filters.log_name ?? '');

    const applyFilter = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            '/master/activity-logs',
            { search, event, log_name: logName },
            { preserveState: true, replace: true },
        );
    };

    const resetFilter = () => {
        setSearch('');
        setEvent('');
        setLogName('');
        router.get('/master/activity-logs', {}, { preserveState: false });
    };

    return (
        <>
            <Head title="Log Aktivitas Sistem - SIARISA" />

            <div className="flex flex-col gap-6 p-4 md:p-8 max-w-7xl mx-auto w-full bg-background min-h-screen">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-2xl bg-[#181A20] text-white">
                                <FontAwesomeIcon icon={faClockRotateLeft} className="size-4 text-[#D2F442]" />
                            </div>
                            <h1 className="text-2xl font-black tracking-tight text-foreground">
                                Log Aktivitas Sistem
                            </h1>
                        </div>
                        <p className="text-xs md:text-sm text-muted-foreground mt-1.5">
                            Riwayat perubahan data penting pada modul PKL, PPDB, dan Pengaturan Sekolah.
                        </p>
                    </div>
                </div>

                {/* Filter Bar */}
                <form
                    onSubmit={applyFilter}
                    className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-card border border-border p-3 rounded-2xl shadow-xs"
                >
                    <div className="relative flex-1">
                        <FontAwesomeIcon
                            icon={faMagnifyingGlass}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground"
                        />
                        <Input
                            placeholder="Cari nama pengguna atau deskripsi aktivitas..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9 text-xs h-9 rounded-xl border-border bg-background"
                        />
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                        <select
                            value={logName}
                            onChange={(e) => setLogName(e.target.value)}
                            className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground"
                        >
                            <option value="">Semua Modul</option>
                            {logNames.map((name) => (
                                <option key={name} value={name}>
                                    {name}
                                </option>
                            ))}
                        </select>

                        <select
                            value={event}
                            onChange={(e) => setEvent(e.target.value)}
                            className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground"
                        >
                            <option value="">Semua Aksi</option>
                            <option value="created">Created</option>
                            <option value="updated">Updated</option>
                            <option value="deleted">Deleted</option>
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
                            title="Reset Filter"
                            className="inline-flex items-center justify-center rounded-xl border border-border bg-background hover:bg-muted px-3 h-9 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        >
                            <FontAwesomeIcon icon={faRotateRight} className="size-3.5" />
                        </button>
                    </div>
                </form>

                {/* Table */}
                <div className="rounded-3xl border border-border bg-card shadow-xs overflow-hidden">
                    {logs.data.length === 0 ? (
                        <div className="p-12 text-center">
                            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-background text-muted-foreground mb-3">
                                <FontAwesomeIcon icon={faClockRotateLeft} className="size-5" />
                            </div>
                            <p className="text-sm font-bold text-foreground">Belum Ada Log Aktivitas</p>
                            <p className="text-xs text-muted-foreground mt-1">
                                Aktivitas perubahan data akan tercatat otomatis di sini.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-background text-xs font-bold text-muted-foreground uppercase tracking-wider border-b border-border">
                                    <tr>
                                        <th className="px-6 py-4">Waktu</th>
                                        <th className="px-6 py-4">Pelaku</th>
                                        <th className="px-6 py-4">Modul</th>
                                        <th className="px-6 py-4 text-center">Aksi</th>
                                        <th className="px-6 py-4">Deskripsi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {logs.data.map((log) => (
                                        <tr key={log.id} className="hover:bg-background/60 transition-colors">
                                            <td className="px-6 py-4 text-xs text-muted-foreground whitespace-nowrap">
                                                {formatDateIndo(log.created_at)}
                                            </td>
                                            <td className="px-6 py-4 text-xs whitespace-nowrap">
                                                <div className="flex items-center gap-1.5 font-bold text-foreground">
                                                    <FontAwesomeIcon icon={faUser} className="size-3 text-muted-foreground" />
                                                    <span>{log.causer?.name ?? 'Sistem'}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-xs font-mono text-muted-foreground whitespace-nowrap">
                                                {log.log_name ?? '-'}
                                            </td>
                                            <td className="px-6 py-4 text-center whitespace-nowrap">
                                                <span
                                                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                                                        EVENT_BADGE[log.event ?? ''] ?? 'bg-muted text-foreground border-border'
                                                    }`}
                                                >
                                                    {log.event ?? log.description}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-xs text-foreground">
                                                <span className="font-semibold">{log.description}</span>
                                                {log.subject_type && (
                                                    <span className="text-muted-foreground ml-1.5">
                                                        ({log.subject_type.split('\\').pop()} #{log.subject_id})
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {logs.last_page > 1 && (
                        <div className="border-t border-border px-6 py-3 flex items-center justify-between bg-background/40">
                            <p className="text-xs text-muted-foreground">
                                Menampilkan {logs.from}–{logs.to} dari {logs.total} log
                            </p>
                            <div className="flex gap-1.5">
                                {Array.from({ length: logs.last_page }, (_, i) => i + 1).map((page) => (
                                    <button
                                        key={page}
                                        type="button"
                                        onClick={() =>
                                            router.get('/master/activity-logs', { ...filters, page }, { preserveState: true })
                                        }
                                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                                            page === logs.current_page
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
