import { Head, router, useForm } from '@inertiajs/react';
import {
    faAward,
    faBuilding,
    faCalendarDays,
    faChalkboardUser,
    faCheck,
    faCheckCircle,
    faCircleCheck,
    faClock,
    faPenToSquare,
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

interface PklGradeData {
    id: number;
    industry_grade: number | string | null;
    teacher_grade: number | string | null;
    final_grade: number | string | null;
    predicate: string | null;
    teacher_notes: string | null;
    industry_notes: string | null;
}

interface ApplicationItem {
    id: number;
    start_date: string;
    end_date: string;
    student: StudentData;
    industry: IndustryData;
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
    activeYear?: { id: number; name: string } | null;
}

export default function SupervisorGrades({ applications, activeYear }: Props) {
    const alert = useSiarisaAlert();
    const [selectedApp, setSelectedApp] = useState<ApplicationItem | null>(null);

    const gradeForm = useForm({
        grade: '',
        notes: '',
    });

    const openGradeModal = (app: ApplicationItem) => {
        setSelectedApp(app);
        gradeForm.setData({
            grade: app.grade?.teacher_grade ? String(app.grade.teacher_grade) : '',
            notes: app.grade?.teacher_notes || '',
        });
        gradeForm.clearErrors();
    };

    const handleGradeSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedApp) return;

        gradeForm.post(`/pkl/supervisor/grades/${selectedApp.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setSelectedApp(null);
                alert.success('Berhasil!', 'Nilai pembimbing sekolah berhasil disimpan.');
            },
            onError: () => {
                alert.error('Gagal Menyimpan Nilai', 'Silakan periksa kembali isian form Anda.');
            },
        });
    };

    return (
        <>
            <Head title="Penilaian Siswa Bimbingan (Sekolah) - SIARISA" />

            <div className="flex flex-col gap-6 p-4 md:p-8 max-w-7xl mx-auto w-full">
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-2xl bg-[#181A20] text-[#D2F442]">
                                <FontAwesomeIcon icon={faChalkboardUser} className="size-4" />
                            </div>
                            <h1 className="text-2xl font-black tracking-tight text-foreground">
                                Penilaian Guru Pembimbing (Bobot 40%)
                            </h1>
                        </div>
                        <p className="mt-1 text-sm font-medium text-muted-foreground">
                            Asesmen laporan PKL, penguasaan kompetensi kejuruan, dan kedisiplinan siswa bimbingan.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="px-3.5 py-1.5 rounded-2xl bg-card border border-border text-xs font-black text-foreground shadow-xs">
                            Tahun Ajaran: {activeYear?.name || '2026/2027'}
                        </span>
                    </div>
                </div>

                {/* Table Data Siswa Bimbingan */}
                <div className="bg-card rounded-3xl border border-border shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-border bg-muted/40 text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                                    <th className="px-6 py-4">Siswa & Rombel</th>
                                    <th className="px-6 py-4">Tempat PKL (DUDI)</th>
                                    <th className="px-6 py-4 text-center">Nilai Industri (60%)</th>
                                    <th className="px-6 py-4 text-center">Nilai Sekolah (40%)</th>
                                    <th className="px-6 py-4 text-center">Nilai Akhir & Predikat</th>
                                    <th className="px-6 py-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/60 font-medium text-foreground">
                                {!applications?.data || applications.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                                            Belum ada siswa bimbingan PKL yang ditugaskan kepada Anda.
                                        </td>
                                    </tr>
                                ) : (
                                    applications.data.map((app) => {
                                        const hasTeacher = Boolean(app.grade && app.grade.teacher_grade !== null);
                                        const hasIndustry = Boolean(app.grade && app.grade.industry_grade !== null);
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

                                                {/* Skor Industri */}
                                                <td className="px-6 py-4 text-center">
                                                    {hasIndustry ? (
                                                        <span className="font-extrabold text-xs text-foreground">
                                                            {Number(app.grade?.industry_grade).toFixed(1)}
                                                        </span>
                                                    ) : (
                                                        <span className="text-[11px] text-muted-foreground italic">
                                                            Belum dinilai
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Skor Sekolah (40%) */}
                                                <td className="px-6 py-4 text-center">
                                                    {hasTeacher ? (
                                                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-[#D2F442]/20 text-[#181A20] dark:text-[#D2F442] border border-[#D2F442]/40">
                                                            <FontAwesomeIcon icon={faCircleCheck} className="size-3" />
                                                            {Number(app.grade?.teacher_grade).toFixed(1)}
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                                                            <FontAwesomeIcon icon={faClock} className="size-3" />
                                                            Belum Ada Nilai
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Nilai Akhir */}
                                                <td className="px-6 py-4 text-center">
                                                    {isCompleted ? (
                                                        <div>
                                                            <div className="font-black text-xs text-foreground">
                                                                {Number(app.grade?.final_grade).toFixed(2)}
                                                            </div>
                                                            <span className="text-[10px] font-bold text-muted-foreground">
                                                                Predikat: {app.grade?.predicate}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-muted-foreground">&mdash;</span>
                                                    )}
                                                </td>

                                                {/* Aksi */}
                                                <td className="px-6 py-4 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() => openGradeModal(app)}
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#181A20] text-[#D2F442] font-black text-xs hover:bg-[#202229] transition-all cursor-pointer"
                                                    >
                                                        <FontAwesomeIcon icon={faPenToSquare} className="size-3" />
                                                        <span>{hasTeacher ? 'Edit Nilai' : 'Input Nilai'}</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* MODAL INPUT NILAI GURU (40%) */}
            <Dialog open={!!selectedApp} onOpenChange={() => setSelectedApp(null)}>
                <DialogContent className="sm:max-w-md rounded-3xl bg-card p-6 border border-border shadow-2xl">
                    <DialogHeader>
                        <div className="flex size-10 items-center justify-center rounded-2xl bg-[#181A20] text-[#D2F442] mb-2 font-black">
                            <FontAwesomeIcon icon={faAward} className="size-4" />
                        </div>
                        <DialogTitle className="text-xl font-black text-foreground">
                            Asesmen Pembimbing Sekolah (40%)
                        </DialogTitle>
                        <DialogDescription className="text-xs font-medium text-muted-foreground">
                            Input nilai untuk <strong>{selectedApp?.student.user.name}</strong> ({selectedApp?.student.classroom?.name}).
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleGradeSubmit} className="space-y-4 pt-2">
                        <div>
                            <Label htmlFor="grade_input" className="text-xs font-bold text-foreground">
                                Nilai Pembimbing Sekolah (Skala 0 – 100) <span className="text-[#FF6B4A]">*</span>
                            </Label>
                            <Input
                                id="grade_input"
                                type="number"
                                step="0.1"
                                min="0"
                                max="100"
                                placeholder="Contoh: 85.5"
                                value={gradeForm.data.grade}
                                onChange={(e) => gradeForm.setData('grade', e.target.value)}
                                className="mt-1.5 rounded-xl border-border bg-background text-sm font-black focus:border-foreground"
                                required
                            />
                            {gradeForm.errors.grade && (
                                <p className="mt-1 text-xs text-[#FF6B4A] font-bold">{gradeForm.errors.grade}</p>
                            )}
                        </div>

                        <div>
                            <Label htmlFor="notes_input" className="text-xs font-bold text-foreground">
                                Catatan Evaluasi & Rekomendasi
                            </Label>
                            <textarea
                                id="notes_input"
                                rows={3}
                                placeholder="Keterangan mengenai laporan PKL, presentasi, sikap siswa, dll..."
                                value={gradeForm.data.notes}
                                onChange={(e) => gradeForm.setData('notes', e.target.value)}
                                className="mt-1.5 w-full rounded-2xl border border-border bg-background p-3 text-xs font-semibold text-foreground focus:border-foreground focus:ring-0"
                            />
                            {gradeForm.errors.notes && (
                                <p className="mt-1 text-xs text-[#FF6B4A] font-bold">{gradeForm.errors.notes}</p>
                            )}
                        </div>

                        <DialogFooter className="pt-3 gap-2 sm:gap-0">
                            <button
                                type="button"
                                onClick={() => setSelectedApp(null)}
                                className="rounded-xl border border-border px-4 py-2 text-xs font-bold text-muted-foreground hover:bg-muted/40 transition-colors cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={gradeForm.processing}
                                className="rounded-xl bg-[#181A20] px-5 py-2 text-xs font-extrabold text-[#D2F442] hover:bg-[#202229] transition-colors cursor-pointer"
                            >
                                {gradeForm.processing ? 'Menyimpan...' : 'Simpan Nilai'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
