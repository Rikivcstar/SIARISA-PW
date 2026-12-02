import { Head, router, useForm } from '@inertiajs/react';
import {
    faAward,
    faBuilding,
    faCalendarDays,
    faCheck,
    faCheckCircle,
    faCircleCheck,
    faClock,
    faDownload,
    faFileExcel,
    faFilePdf,
    faFilter,
    faMagnifyingGlass,
    faPenToSquare,
    faRotateRight,
    faStar,
    faUserCheck,
    faUserGraduate,
    faXmark,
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

interface UserData {
    id: number;
    name: string;
    email: string;
}

interface MajorData {
    id: number;
    name: string;
    code: string;
}

interface ClassroomData {
    id: number;
    name: string;
    major_id: number;
}

interface StudentData {
    id: number;
    nis: string;
    user: UserData;
    major?: MajorData;
    classroom?: ClassroomData;
}

interface IndustryData {
    id: number;
    name: string;
    city: string | null;
}

interface TeacherData {
    id: number;
    user: UserData;
}

interface IndustrySupervisorData {
    id: number;
    user: UserData;
}

interface PklSupervisorData {
    id: number;
    teacher?: TeacherData;
    industrySupervisor?: IndustrySupervisorData;
}

interface PklGradeData {
    id: number;
    industry_grade: number | string | null;
    teacher_grade: number | string | null;
    final_grade: number | string | null;
    predicate: string | null;
    certificate_number: string | null;
    certificate_date: string | null;
    industry_notes: string | null;
    teacher_notes: string | null;
    notes: string | null;
}

interface ApplicationItem {
    id: number;
    start_date: string;
    end_date: string;
    student: StudentData;
    industry: IndustryData;
    supervisor?: PklSupervisorData;
    grade?: PklGradeData | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    applications: {
        data: ApplicationItem[];
        current_page: number;
        last_page: number;
        total: number;
        from: number | null;
        to: number | null;
        links: PaginationLink[];
    };
    majors: MajorData[];
    classrooms: ClassroomData[];
    activeYear?: { id: number; name: string } | null;
    filters: {
        search?: string;
        major_id?: string;
        classroom_id?: string;
        predicate?: string;
        status?: string;
    };
    kpi: {
        total_students: number;
        completed_count: number;
        unrated_count: number;
        average_score: number;
        predicate_counts: {
            A: number;
            B: number;
            C: number;
            D: number;
        };
    };
}

export default function PklGradesIndex({
    applications,
    majors,
    classrooms,
    activeYear,
    filters,
    kpi,
}: Props) {
    const alert = useSiarisaAlert();

    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [selectedMajor, setSelectedMajor] = useState(filters.major_id || '');
    const [selectedClassroom, setSelectedClassroom] = useState(filters.classroom_id || '');
    const [selectedPredicate, setSelectedPredicate] = useState(filters.predicate || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || '');

    const [editingApp, setEditingApp] = useState<ApplicationItem | null>(null);

    const adminForm = useForm({
        industry_grade: '',
        teacher_grade: '',
        industry_notes: '',
        teacher_notes: '',
        notes: '',
    });

    const handleFilterSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/pkl/grades',
            {
                search: searchQuery,
                major_id: selectedMajor,
                classroom_id: selectedClassroom,
                predicate: selectedPredicate,
                status: selectedStatus,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleResetFilters = () => {
        setSearchQuery('');
        setSelectedMajor('');
        setSelectedClassroom('');
        setSelectedPredicate('');
        setSelectedStatus('');
        router.get('/pkl/grades', {}, { preserveState: true, replace: true });
    };

    const openEditModal = (app: ApplicationItem) => {
        setEditingApp(app);
        adminForm.setData({
            industry_grade: app.grade?.industry_grade ? String(app.grade.industry_grade) : '',
            teacher_grade: app.grade?.teacher_grade ? String(app.grade.teacher_grade) : '',
            industry_notes: app.grade?.industry_notes || '',
            teacher_notes: app.grade?.teacher_notes || '',
            notes: app.grade?.notes || '',
        });
        adminForm.clearErrors();
    };

    const handleAdminSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingApp) return;

        adminForm.post(`/pkl/grades/${editingApp.id}/admin`, {
            preserveScroll: true,
            onSuccess: () => {
                setEditingApp(null);
                alert.success('Berhasil!', 'Nilai PKL berhasil diperbarui.');
            },
            onError: () => {
                alert.error('Gagal Menyimpan', 'Silakan periksa kembali isian angka nilai.');
            },
        });
    };

    return (
        <>
            <Head title="Rekapitulasi Nilai & Sertifikat PKL - SIARISA" />

            <div className="flex flex-col gap-6 p-4 md:p-8 max-w-7xl mx-auto w-full">
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-2xl bg-[#181A20] text-[#D2F442]">
                                <FontAwesomeIcon icon={faAward} className="size-4" />
                            </div>
                            <h1 className="text-2xl font-black tracking-tight text-foreground">
                                Rekapitulasi Nilai & Sertifikat PKL
                            </h1>
                        </div>
                        <p className="mt-1 text-sm font-medium text-muted-foreground">
                            Monitoring rekapitulasi penilaian industri, penilaian sekolah, kalkulasi predikat kelulusan, dan penerbitan sertifikat resmi.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <a
                            href={`/pkl/grades/export/excel?search=${encodeURIComponent(searchQuery)}&major_id=${selectedMajor}&classroom_id=${selectedClassroom}&predicate=${selectedPredicate}&status=${selectedStatus}`}
                            className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition-colors"
                        >
                            <FontAwesomeIcon icon={faFileExcel} className="size-3.5" />
                            <span>Export Excel</span>
                        </a>
                        <a
                            href={`/pkl/grades/export/pdf?search=${encodeURIComponent(searchQuery)}&major_id=${selectedMajor}&classroom_id=${selectedClassroom}&predicate=${selectedPredicate}&status=${selectedStatus}`}
                            className="inline-flex items-center gap-1.5 rounded-2xl bg-[#FF6B4A] hover:bg-[#e55a3b] px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition-colors"
                        >
                            <FontAwesomeIcon icon={faFilePdf} className="size-3.5" />
                            <span>Export PDF</span>
                        </a>
                        <span className="px-3.5 py-1.5 rounded-2xl bg-card border border-border text-xs font-black text-foreground shadow-xs">
                            Tahun Ajaran: {activeYear?.name || '2026/2027'}
                        </span>
                    </div>
                </div>

                {/* KPI Metrics Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                    <div className="bg-card rounded-2xl p-4 border border-border shadow-xs hover:border-[#D2F442] transition-colors">
                        <div className="flex items-center justify-between gap-2">
                            <div className="text-[11px] font-black uppercase text-muted-foreground">Total Siswa PKL</div>
                            <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
                                <FontAwesomeIcon icon={faUserGraduate} className="size-3.5" />
                            </div>
                        </div>
                        <div className="text-2xl font-black text-foreground mt-1.5">{kpi.total_students}</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">Penempatan aktif</div>
                    </div>

                    <div className="bg-card rounded-2xl p-4 border border-border shadow-xs hover:border-[#D2F442] transition-colors">
                        <div className="flex items-center justify-between gap-2">
                            <div className="text-[11px] font-black uppercase text-foreground">Sudah Dinilai</div>
                            <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#D2F442]/20 text-foreground dark:text-[#D2F442]">
                                <FontAwesomeIcon icon={faCircleCheck} className="size-3.5" />
                            </div>
                        </div>
                        <div className="text-2xl font-black text-foreground mt-1.5 flex items-center gap-2">
                            <span>{kpi.completed_count}</span>
                            <span className="size-2 rounded-full bg-[#D2F442]" />
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">Sertifikat siap cetak</div>
                    </div>

                    <div className="bg-card rounded-2xl p-4 border border-amber-500/30 shadow-xs hover:border-amber-500 transition-colors">
                        <div className="flex items-center justify-between gap-2">
                            <div className="text-[11px] font-black uppercase text-amber-600 dark:text-amber-400">Belum Lengkap</div>
                            <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                                <FontAwesomeIcon icon={faClock} className="size-3.5" />
                            </div>
                        </div>
                        <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1.5">{kpi.unrated_count}</div>
                        <div className="text-[10px] text-amber-700/80 dark:text-amber-300/80 mt-0.5">Menunggu asesmen</div>
                    </div>

                    <div className="bg-card rounded-2xl p-4 border border-border shadow-xs hover:border-[#D2F442] transition-colors">
                        <div className="flex items-center justify-between gap-2">
                            <div className="text-[11px] font-black uppercase text-muted-foreground">Rata-Rata Nilai</div>
                            <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
                                <FontAwesomeIcon icon={faStar} className="size-3.5" />
                            </div>
                        </div>
                        <div className="text-2xl font-black text-foreground mt-1.5">{kpi.average_score.toFixed(1)}</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">Skala 0 – 100</div>
                    </div>

                    <div className="col-span-2 lg:col-span-1 bg-card rounded-2xl p-4 border border-border shadow-xs hover:border-[#D2F442] transition-colors">
                        <div className="flex items-center justify-between gap-2">
                            <div className="text-[11px] font-black uppercase text-muted-foreground">Komposisi Predikat</div>
                            <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
                                <FontAwesomeIcon icon={faAward} className="size-3.5" />
                            </div>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-extrabold mt-2">
                            <span className="px-1.5 py-0.5 rounded bg-[#D2F442] text-[#181A20] text-[10px]">A: {kpi.predicate_counts.A}</span>
                            <span className="px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-700 dark:text-blue-400 text-[10px]">B: {kpi.predicate_counts.B}</span>
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 text-[10px]">C: {kpi.predicate_counts.C}</span>
                            <span className="px-1.5 py-0.5 rounded bg-[#FF6B4A]/15 text-[#FF6B4A] text-[10px]">D: {kpi.predicate_counts.D}</span>
                        </div>
                    </div>
                </div>

                {/* Filter and Search Bar */}
                <div className="bg-card rounded-3xl p-5 border border-border shadow-xs space-y-4">
                    <form onSubmit={handleFilterSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                        <div className="lg:col-span-2 relative">
                            <FontAwesomeIcon
                                icon={faMagnifyingGlass}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground size-3.5"
                            />
                            <Input
                                type="text"
                                placeholder="Cari nama siswa, NIS, industri..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 rounded-xl border-border bg-muted/40 text-xs font-semibold focus:border-foreground"
                            />
                        </div>

                        <div>
                            <select
                                value={selectedMajor}
                                onChange={(e) => setSelectedMajor(e.target.value)}
                                className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground focus:border-foreground focus:ring-0 cursor-pointer"
                            >
                                <option value="">Semua Jurusan</option>
                                {majors.map((m) => (
                                    <option key={m.id} value={m.id}>
                                        {m.code} - {m.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <select
                                value={selectedPredicate}
                                onChange={(e) => setSelectedPredicate(e.target.value)}
                                className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground focus:border-foreground focus:ring-0 cursor-pointer"
                            >
                                <option value="">Semua Predikat</option>
                                <option value="A">Predikat A (Sangat Baik)</option>
                                <option value="B">Predikat B (Baik)</option>
                                <option value="C">Predikat C (Cukup)</option>
                                <option value="D">Predikat D (Kurang)</option>
                            </select>
                        </div>

                        <div>
                            <select
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground focus:border-foreground focus:ring-0 cursor-pointer"
                            >
                                <option value="">Semua Status</option>
                                <option value="completed">Sudah Lengkap</option>
                                <option value="partial">Sebagian Dinilai</option>
                                <option value="unrated">Belum Ada Nilai</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="submit"
                                className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 rounded-xl bg-[#181A20] text-[#D2F442] text-xs font-extrabold hover:bg-[#202229] transition-colors cursor-pointer"
                            >
                                <FontAwesomeIcon icon={faFilter} className="size-3" />
                                <span>Filter</span>
                            </button>

                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border text-muted-foreground hover:bg-muted/40 transition-colors cursor-pointer"
                                title="Reset Filter"
                            >
                                <FontAwesomeIcon icon={faRotateRight} className="size-3.5" />
                            </button>
                        </div>
                    </form>
                </div>

                {/* Table Data Rekap Nilai */}
                <div className="bg-card rounded-3xl border border-border shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-border bg-muted/40 text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                                    <th className="px-6 py-4">Siswa & Rombel</th>
                                    <th className="px-6 py-4">DUDI Mitra</th>
                                    <th className="px-6 py-4 text-center">Industri (60%)</th>
                                    <th className="px-6 py-4 text-center">Sekolah (40%)</th>
                                    <th className="px-6 py-4 text-center">Nilai Akhir</th>
                                    <th className="px-6 py-4 text-center">Predikat</th>
                                    <th className="px-6 py-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/60 font-medium text-foreground">
                                {!applications?.data || applications.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                                            Tidak ada data penilaian PKL yang sesuai kriteria pencarian.
                                        </td>
                                    </tr>
                                ) : (
                                    applications.data.map((app) => {
                                        const hasIndustry = Boolean(app.grade && app.grade.industry_grade !== null);
                                        const hasTeacher = Boolean(app.grade && app.grade.teacher_grade !== null);
                                        const isCompleted = Boolean(app.grade && app.grade.final_grade !== null);

                                        return (
                                            <tr key={app.id} className="hover:bg-muted/40 transition-colors">
                                                {/* Siswa */}
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#181A20] text-[#D2F442] font-black">
                                                            <FontAwesomeIcon icon={faUserGraduate} className="size-4" />
                                                        </div>
                                                        <div>
                                                            <div className="font-extrabold text-sm text-foreground">
                                                                {app.student.user.name}
                                                            </div>
                                                            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-0.5">
                                                                <span className="font-bold">NIS: {app.student.nis}</span>
                                                                <span>&bull;</span>
                                                                <span className="px-1.5 py-0.2 rounded bg-[#D2F442] text-[#181A20] font-black text-[10px]">
                                                                    {app.student.major?.code}
                                                                </span>
                                                                <span>{app.student.classroom?.name}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Industri */}
                                                <td className="px-6 py-4">
                                                    <div className="font-extrabold text-xs text-foreground">
                                                        {app.industry.name}
                                                    </div>
                                                    <div className="text-[11px] text-muted-foreground mt-0.5">
                                                        {app.industry.city || 'Bogor'}
                                                    </div>
                                                </td>

                                                {/* Nilai Industri */}
                                                <td className="px-6 py-4 text-center">
                                                    {hasIndustry ? (
                                                        <span className="font-extrabold text-xs text-foreground">
                                                            {Number(app.grade?.industry_grade).toFixed(1)}
                                                        </span>
                                                    ) : (
                                                        <span className="text-[11px] text-muted-foreground italic">&mdash;</span>
                                                    )}
                                                </td>

                                                {/* Nilai Sekolah */}
                                                <td className="px-6 py-4 text-center">
                                                    {hasTeacher ? (
                                                        <span className="font-extrabold text-xs text-foreground">
                                                            {Number(app.grade?.teacher_grade).toFixed(1)}
                                                        </span>
                                                    ) : (
                                                        <span className="text-[11px] text-muted-foreground italic">&mdash;</span>
                                                    )}
                                                </td>

                                                {/* Nilai Akhir */}
                                                <td className="px-6 py-4 text-center">
                                                    {isCompleted ? (
                                                        <span className="font-black text-sm text-foreground">
                                                            {Number(app.grade?.final_grade).toFixed(2)}
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold">
                                                            Belum Lengkap
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Predikat */}
                                                <td className="px-6 py-4 text-center">
                                                    {isCompleted ? (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-black bg-[#D2F442] text-[#181A20]">
                                                            {app.grade?.predicate}
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs text-muted-foreground">&mdash;</span>
                                                    )}
                                                </td>

                                                {/* Aksi */}
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        {/* Tombol Cetak Sertifikat (Jika Selesai) */}
                                                        {isCompleted && app.grade && (
                                                            <a
                                                                href={`/pkl/grades/${app.grade.id}/certificate`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-[#D2F442] hover:text-[#181A20] transition-colors cursor-pointer"
                                                                title="Unduh Sertifikat PKL (PDF)"
                                                            >
                                                                <FontAwesomeIcon icon={faDownload} className="size-3.5" />
                                                            </a>
                                                        )}

                                                        {/* Tombol Edit/Override Nilai Admin */}
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditModal(app)}
                                                            className="flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-[#181A20] hover:text-[#D2F442] transition-colors cursor-pointer"
                                                            title="Edit / Input Nilai PKL"
                                                        >
                                                            <FontAwesomeIcon icon={faPenToSquare} className="size-3.5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {applications && applications.last_page > 1 && (
                        <div className="flex items-center justify-between p-4 border-t border-border bg-muted/40 text-xs">
                            <span className="text-muted-foreground font-semibold">
                                Menampilkan {applications.from ?? 0} - {applications.to ?? 0} dari {applications.total} siswa
                            </span>
                            <div className="flex items-center gap-1">
                                {applications.links.map((link, idx) => (
                                    <button
                                        key={idx}
                                        disabled={!link.url}
                                        onClick={() => link.url && router.get(link.url, {}, { preserveState: true })}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                        className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${link.active
                                            ? 'bg-[#181A20] text-[#D2F442]'
                                            : link.url
                                                ? 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                                : 'text-muted-foreground/40 cursor-not-allowed'
                                            }`}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL EDIT / OVERRIDE NILAI ADMIN */}
            <Dialog open={!!editingApp} onOpenChange={() => setEditingApp(null)}>
                <DialogContent className="sm:max-w-md rounded-3xl bg-card p-6 border border-border shadow-2xl">
                    <DialogHeader>
                        <div className="flex size-10 items-center justify-center rounded-2xl bg-[#181A20] text-[#D2F442] mb-2 font-black">
                            <FontAwesomeIcon icon={faAward} className="size-4" />
                        </div>
                        <DialogTitle className="text-xl font-black text-foreground">
                            Kelola Nilai PKL Siswa
                        </DialogTitle>
                        <DialogDescription className="text-xs font-medium text-muted-foreground">
                            Input atau sesuaikan nilai industri dan nilai pembimbing untuk <strong>{editingApp?.student.user.name}</strong>.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleAdminSubmit} className="space-y-4 pt-2">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <Label htmlFor="adm_ind_grade" className="text-xs font-bold text-foreground">
                                    Nilai Industri (60%)
                                </Label>
                                <Input
                                    id="adm_ind_grade"
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    max="100"
                                    placeholder="0 - 100"
                                    value={adminForm.data.industry_grade}
                                    onChange={(e) => adminForm.setData('industry_grade', e.target.value)}
                                    className="mt-1 rounded-xl bg-background border-border text-xs font-bold"
                                />
                            </div>

                            <div>
                                <Label htmlFor="adm_tch_grade" className="text-xs font-bold text-foreground">
                                    Nilai Sekolah (40%)
                                </Label>
                                <Input
                                    id="adm_tch_grade"
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    max="100"
                                    placeholder="0 - 100"
                                    value={adminForm.data.teacher_grade}
                                    onChange={(e) => adminForm.setData('teacher_grade', e.target.value)}
                                    className="mt-1 rounded-xl bg-background border-border text-xs font-bold"
                                />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="adm_ind_notes" className="text-xs font-bold text-foreground">
                                Catatan Asesmen Industri
                            </Label>
                            <textarea
                                id="adm_ind_notes"
                                rows={2}
                                placeholder="Keterangan dari pembimbing DUDI..."
                                value={adminForm.data.industry_notes}
                                onChange={(e) => adminForm.setData('industry_notes', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-border bg-background p-2.5 text-xs font-semibold text-foreground focus:border-foreground focus:ring-0"
                            />
                        </div>

                        <div>
                            <Label htmlFor="adm_tch_notes" className="text-xs font-bold text-foreground">
                                Catatan Pembimbing Sekolah
                            </Label>
                            <textarea
                                id="adm_tch_notes"
                                rows={2}
                                placeholder="Keterangan dari guru pembimbing..."
                                value={adminForm.data.teacher_notes}
                                onChange={(e) => adminForm.setData('teacher_notes', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-border bg-background p-2.5 text-xs font-semibold text-foreground focus:border-foreground focus:ring-0"
                            />
                        </div>

                        <DialogFooter className="pt-3 gap-2 sm:gap-0">
                            <button
                                type="button"
                                onClick={() => setEditingApp(null)}
                                className="rounded-xl border border-border px-4 py-2 text-xs font-bold text-muted-foreground hover:bg-muted/40 transition-colors cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={adminForm.processing}
                                className="rounded-xl bg-[#181A20] px-5 py-2 text-xs font-extrabold text-[#D2F442] hover:bg-[#202229] transition-colors cursor-pointer"
                            >
                                {adminForm.processing ? 'Menyimpan...' : 'Simpan Nilai'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
