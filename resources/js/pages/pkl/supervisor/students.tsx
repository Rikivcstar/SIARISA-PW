import { Head, Link } from '@inertiajs/react';
import {
    faAward,
    faBookOpenReader,
    faBuilding,
    faCalendarCheck,
    faCalendarDays,
    faCircleCheck,
    faClock,
    faFilePdf,
    faUserCheck,
    faUserGraduate,
    faUsers,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React from 'react';
import { formatDateIndo } from '@/lib/utils';

interface ApplicationItem {
    id: number;
    start_date: string | null;
    end_date: string | null;
    attendances_count: number;
    journals_count: number;
    student: {
        id: number;
        nis: string;
        user: { name: string; email: string };
        classroom?: { name: string } | null;
        major?: { name: string; code: string } | null;
    };
    industry: {
        id: number;
        name: string;
        city: string | null;
    };
    supervisor?: {
        teacher?: { user?: { name: string } } | null;
        industrySupervisor?: { user?: { name: string } } | null;
    } | null;
    grade?: {
        final_grade: number | string | null;
        predicate: string | null;
    } | null;
}

interface Paginated<T> {
    data: T[];
    total: number;
}

interface Props {
    applications: Paginated<ApplicationItem>;
    activeYear?: { id: number; name: string } | null;
    mode: 'teacher' | 'industry';
}

export default function SupervisorStudentsIndex({ applications, activeYear, mode }: Props) {
    const isIndustry = mode === 'industry';
    const items = applications.data ?? [];
    const gradedCount = items.filter((a) => a.grade?.final_grade !== null && a.grade?.final_grade !== undefined).length;
    const totalJournals = items.reduce((sum, a) => sum + (a.journals_count || 0), 0);

    return (
        <>
            <Head title={`${isIndustry ? 'Siswa PKL Industri' : 'Siswa Bimbingan PKL'} - SIARISA`} />

            <div className="flex flex-col gap-6 p-4 md:p-6 w-full bg-background min-h-screen">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-2xl bg-[#181A20] text-white">
                                <FontAwesomeIcon icon={faUsers} className="size-4 text-[#D2F442]" />
                            </div>
                            <h1 className="text-2xl font-black tracking-tight text-foreground">
                                {isIndustry ? 'Siswa PKL Industri' : 'Daftar Siswa Bimbingan PKL'}
                            </h1>
                        </div>
                        <p className="text-xs md:text-sm text-muted-foreground mt-1.5">
                            {isIndustry
                                ? 'Pantau keaktifan presensi, jurnal kegiatan, dan status penilaian siswa PKL di perusahaan Anda.'
                                : 'Pantau perkembangan presensi, jurnal harian, dan penilaian siswa bimbingan Anda.'}
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="px-3.5 py-1.5 rounded-2xl bg-card border border-border text-xs font-black text-foreground shadow-xs">
                            Tahun Ajaran: {activeYear?.name || '2026/2027'}
                        </span>
                    </div>
                </div>

                {/* KPI Cards with Icons */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="rounded-2xl border border-border bg-card p-5 shadow-xs hover:border-[#D2F442] transition-colors">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                Total Siswa Aktif
                            </span>
                            <div className="flex size-9 items-center justify-center rounded-xl bg-muted text-foreground">
                                <FontAwesomeIcon icon={faUserGraduate} className="size-4" />
                            </div>
                        </div>
                        <p className="text-2xl font-black text-foreground mt-2">{applications.total}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">Penempatan PKL disetujui</p>
                    </div>

                    <div className="rounded-2xl border border-border bg-card p-5 shadow-xs hover:border-[#D2F442] transition-colors">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                Total Jurnal Masuk
                            </span>
                            <div className="flex size-9 items-center justify-center rounded-xl bg-muted text-foreground">
                                <FontAwesomeIcon icon={faBookOpenReader} className="size-4" />
                            </div>
                        </div>
                        <p className="text-2xl font-black text-foreground mt-2">{totalJournals}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">Catatan kegiatan harian</p>
                    </div>

                    <div className="rounded-2xl border border-border bg-card p-5 shadow-xs hover:border-[#D2F442] transition-colors">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                Sudah Dinilai Final
                            </span>
                            <div className="flex size-9 items-center justify-center rounded-xl bg-[#D2F442]/20 text-foreground dark:text-[#D2F442]">
                                <FontAwesomeIcon icon={faCircleCheck} className="size-4" />
                            </div>
                        </div>
                        <p className="text-2xl font-black text-foreground mt-2">{gradedCount}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">Dari {items.length} siswa ditampilkan</p>
                    </div>
                </div>

                {/* Table */}
                <div className="rounded-3xl border border-border bg-card shadow-xs overflow-hidden">
                    {items.length === 0 ? (
                        <div className="p-12 text-center">
                            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-background text-muted-foreground mb-3">
                                <FontAwesomeIcon icon={faUserGraduate} className="size-5" />
                            </div>
                            <p className="text-sm font-bold text-foreground">Belum Ada Siswa PKL Ditugaskan</p>
                            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                                Data siswa akan tampil di sini setelah pengajuan PKL disetujui dan pembimbing ditetapkan.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-background text-xs font-bold text-muted-foreground uppercase tracking-wider border-b border-border">
                                    <tr>
                                        <th className="px-6 py-4">Siswa & Rombel</th>
                                        <th className="px-6 py-4">DUDI / Industri</th>
                                        <th className="px-6 py-4">Periode PKL</th>
                                        <th className="px-6 py-4 text-center">Presensi / Jurnal</th>
                                        <th className="px-6 py-4 text-center">Nilai</th>
                                        <th className="px-6 py-4 text-right">Aksi Cepat</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {items.map((app) => (
                                        <tr key={app.id} className="hover:bg-background/60 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="font-extrabold text-foreground">{app.student.user.name}</div>
                                                <div className="text-xs text-muted-foreground mt-0.5">
                                                    NIS: {app.student.nis} &bull; {app.student.major?.code ?? '-'}{' '}
                                                    {app.student.classroom?.name ? `(${app.student.classroom.name})` : ''}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-1.5 font-bold text-foreground text-xs">
                                                    <FontAwesomeIcon icon={faBuilding} className="size-3 text-muted-foreground" />
                                                    <span>{app.industry.name}</span>
                                                </div>
                                                {app.industry.city && (
                                                    <div className="text-xs text-muted-foreground mt-0.5 pl-4.5">
                                                        {app.industry.city}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-xs text-muted-foreground whitespace-nowrap">
                                                <div className="flex items-center gap-1.5 font-medium text-foreground">
                                                    <FontAwesomeIcon icon={faCalendarDays} className="size-3 text-muted-foreground" />
                                                    <span>{app.start_date ? formatDateIndo(app.start_date) : '-'}</span>
                                                </div>
                                                <div className="mt-0.5 pl-4.5">
                                                    s/d {app.end_date ? formatDateIndo(app.end_date) : '-'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center whitespace-nowrap">
                                                <div className="inline-flex items-center gap-2 text-xs font-bold">
                                                    <span className="inline-flex items-center gap-1 rounded-lg bg-background px-2.5 py-1 border border-border text-foreground">
                                                        <FontAwesomeIcon icon={faCalendarCheck} className="size-3 text-[#D2F442]" />
                                                        {app.attendances_count}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 rounded-lg bg-background px-2.5 py-1 border border-border text-foreground">
                                                        <FontAwesomeIcon icon={faBookOpenReader} className="size-3 text-blue-400" />
                                                        {app.journals_count}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center whitespace-nowrap">
                                                {app.grade?.final_grade ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D2F442]/20 px-3 py-1 text-xs font-bold text-foreground dark:text-[#D2F442] border border-[#D2F442]/40">
                                                        {Number(app.grade.final_grade).toFixed(1)} ({app.grade.predicate})
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-500 border border-amber-500/30">
                                                        <FontAwesomeIcon icon={faClock} className="size-3" />
                                                        Belum Final
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                <div className="inline-flex items-center gap-2">
                                                    <Link
                                                        href="/pkl/supervisor/journals"
                                                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background hover:bg-muted px-3 py-1.5 text-xs font-bold text-foreground transition-colors"
                                                    >
                                                        <FontAwesomeIcon icon={faUserCheck} className="size-3" />
                                                        <span>Jurnal</span>
                                                    </Link>
                                                    <a
                                                        href={`/pkl/applications/${app.id}/logbook`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background hover:bg-muted px-3 py-1.5 text-xs font-bold text-foreground transition-colors"
                                                        title="Cetak Logbook & Presensi PKL (PDF)"
                                                    >
                                                        <FontAwesomeIcon icon={faFilePdf} className="size-3 text-rose-500" />
                                                        <span>Logbook</span>
                                                    </a>
                                                    <Link
                                                        href={isIndustry ? '/pkl/industry/grades' : '/pkl/supervisor/grades'}
                                                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#181A20] hover:bg-black px-3 py-1.5 text-xs font-bold text-white transition-colors"
                                                    >
                                                        <FontAwesomeIcon icon={faAward} className="size-3 text-[#D2F442]" />
                                                        <span>Nilai</span>
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
