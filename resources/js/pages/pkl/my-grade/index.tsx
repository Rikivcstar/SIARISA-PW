import { Head, Link } from '@inertiajs/react';
import {
    faAward,
    faBuilding,
    faCalendarDays,
    faChalkboardUser,
    faCheckCircle,
    faClock,
    faDownload,
    faFilePdf,
    faGraduationCap,
    faIdCard,
    faLocationDot,
    faPhone,
    faStar,
    faUserCheck,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React from 'react';
import { RichTextContent } from '@/components/rich-text-content';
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
    address: string;
    city: string | null;
    phone: string | null;
}

interface TeacherData {
    id: number;
    nip: string | null;
    user: UserData;
}

interface IndustrySupervisorData {
    id: number;
    position: string | null;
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
}

interface PklApplicationData {
    id: number;
    status: string;
    start_date: string;
    end_date: string;
    industry: IndustryData;
    supervisor?: PklSupervisorData;
    grade?: PklGradeData | null;
}

interface Props {
    student?: StudentData | null;
    application?: PklApplicationData | null;
    grade?: PklGradeData | null;
    activeYear?: { id: number; name: string } | null;
}

export default function MyGradeIndex({ student, application, grade, activeYear }: Props) {
    const isCompleted = Boolean(grade && grade.final_grade !== null && grade.predicate !== null);
    const hasIndustryGrade = Boolean(grade && grade.industry_grade !== null);
    const hasTeacherGrade = Boolean(grade && grade.teacher_grade !== null);

    return (
        <>
            <Head title="Nilai & Sertifikat PKL - Portal Siswa" />

            <div className="flex flex-col gap-6 p-4 md:p-6 w-full">
                {/* Header Banner Siswa */}
                <div className="relative overflow-hidden rounded-3xl bg-[#181A20] text-white p-6 md:p-8 shadow-sm border border-[#232730]">
                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#D2F442]/20 text-[#D2F442] border border-[#D2F442]/30 mb-3">
                                Tahun Ajaran {activeYear?.name || '2026/2027'}
                            </span>
                            <h1 className="text-2xl md:text-3xl font-black tracking-tight">
                                Transkrip Nilai & Sertifikat PKL
                            </h1>
                            <p className="mt-1 text-xs md:text-sm text-white/70 font-medium">
                                SMK Islam Terpadu Ar-Risalah Cariu &bull; Evaluasi Capaian Praktik Kerja Lapangan
                            </p>

                            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-extrabold text-[#D2F442]">
                                    {student?.user?.name}
                                </span>
                                <span className="text-white/40">&bull;</span>
                                <span className="text-white/80">NIS: {student?.nis}</span>
                                <span className="text-white/40">&bull;</span>
                                <span className="px-2 py-0.5 rounded bg-white/10 text-white font-bold">
                                    {student?.major?.code} - {student?.classroom?.name}
                                </span>
                            </div>
                        </div>

                        <div className="hidden sm:flex size-16 items-center justify-center rounded-2xl bg-[#D2F442] text-[#181A20] font-black shadow-lg">
                            <FontAwesomeIcon icon={faAward} className="size-8" />
                        </div>
                    </div>
                </div>

                {!application ? (
                    <div className="bg-card rounded-3xl p-8 border border-border shadow-xs text-center space-y-3">
                        <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground mx-auto">
                            <FontAwesomeIcon icon={faGraduationCap} className="size-5" />
                        </div>
                        <h3 className="text-base font-bold text-foreground">Belum Memiliki Penempatan PKL</h3>
                        <p className="text-xs text-muted-foreground max-w-md mx-auto">
                            Anda belum memiliki berkas pengajuan PKL yang disetujui. Pastikan pengajuan tempat PKL Anda telah diverifikasi oleh koordinator.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* KARTU HASIL AKHIR & DOWNLOAD SERTIFIKAT */}
                        <div className="bg-card rounded-3xl p-6 md:p-8 border border-border shadow-xs">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
                                <div>
                                    <div className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                                        Status Capaian Asesmen PKL
                                    </div>
                                    <h2 className="text-xl font-black text-foreground mt-0.5">
                                        {isCompleted ? 'Hasil Evaluasi Selesai & Sertifikat Terbit' : 'Proses Penginputan Nilai Berjalan'}
                                    </h2>
                                </div>

                                <div>
                                    {isCompleted ? (
                                        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black bg-[#D2F442] text-[#181A20] shadow-2xs">
                                            <FontAwesomeIcon icon={faCheckCircle} className="size-4" />
                                            LULUS (TERSERTIFIKASI)
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                                            <FontAwesomeIcon icon={faClock} className="size-4" />
                                            MENUNGGU KELENGKAPAN NILAI
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* JIKA NILAI LENGKAP: HIGHLIGHT NILAI AKHIR & TOMBOL DOWNLOAD */}
                            {isCompleted && (
                                <div className="mt-6 p-6 rounded-2xl bg-gradient-to-br from-[#181A20] to-[#252833] text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-md border border-[#323644]">
                                    <div className="space-y-2">
                                        <div className="inline-flex items-center gap-1.5 text-xs font-black text-[#D2F442] uppercase tracking-wider">
                                            <FontAwesomeIcon icon={faStar} />
                                            <span>Nilai Akhir Kelulusan PKL</span>
                                        </div>
                                        <div className="flex items-baseline gap-3">
                                            <span className="text-4xl md:text-5xl font-black tracking-tight text-white">
                                                {Number(grade?.final_grade).toFixed(2)}
                                            </span>
                                            <span className="text-lg font-bold text-[#D2F442]">
                                                / 100
                                            </span>
                                            <span className="px-3 py-1 rounded-xl bg-white/10 text-xs font-extrabold text-white border border-white/20">
                                                Predikat: {grade?.predicate}
                                            </span>
                                        </div>
                                        <div className="text-xs text-white/70 font-medium">
                                            Nomor Registrasi Sertifikat: <strong className="text-white">{grade?.certificate_number}</strong>
                                        </div>
                                    </div>

                                    <div>
                                        <a
                                            href="/pkl/my-grade/certificate"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#D2F442] text-[#181A20] font-black text-xs md:text-sm hover:bg-[#c5e43b] transition-all shadow-md active:scale-95 cursor-pointer"
                                        >
                                            <FontAwesomeIcon icon={faDownload} className="size-4" />
                                            <span>Unduh Sertifikat PKL Resmi (PDF)</span>
                                        </a>
                                    </div>
                                </div>
                            )}

                            {/* PROGRESS TRACKER JIKA BELUM LENGKAP */}
                            {!isCompleted && (
                                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className={`p-4 rounded-2xl border ${hasIndustryGrade ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-border bg-muted/40'}`}>
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-foreground">Asesmen Industri (Bobot 60%)</span>
                                            <span className={`text-xs font-black ${hasIndustryGrade ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                                                {hasIndustryGrade ? `Skor: ${grade?.industry_grade}` : 'Menunggu Input DUDI'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className={`p-4 rounded-2xl border ${hasTeacherGrade ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-border bg-muted/40'}`}>
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-foreground">Asesmen Sekolah (Bobot 40%)</span>
                                            <span className={`text-xs font-black ${hasTeacherGrade ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                                                {hasTeacherGrade ? `Skor: ${grade?.teacher_grade}` : 'Menunggu Input Guru'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* RINCIAN KOMPONEN PENILAIAN */}
                            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
                                {/* Skor Lapangan Industri (60%) */}
                                <div className="p-5 rounded-2xl bg-muted/40 border border-border space-y-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="flex size-9 items-center justify-center rounded-xl bg-[#181A20] text-[#D2F442] font-black">
                                                <FontAwesomeIcon icon={faBuilding} className="size-4" />
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-black uppercase text-muted-foreground">
                                                    Asesmen Industri (60%)
                                                </div>
                                                <div className="text-sm font-extrabold text-foreground">
                                                    {application.industry.name}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <div className="text-2xl font-black text-foreground">
                                                {hasIndustryGrade ? Number(grade?.industry_grade).toFixed(1) : '-'}
                                            </div>
                                            <div className="text-[10px] text-muted-foreground font-bold">Skala 0–100</div>
                                        </div>
                                    </div>

                                    {grade?.industry_notes && (
                                        <div className="pt-2 border-t border-border/80">
                                            <span className="text-[10px] font-black uppercase text-muted-foreground">Catatan Pembimbing Lapangan:</span>
                                            <div className="text-xs text-foreground mt-1">
                                                <RichTextContent content={grade.industry_notes} />
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Skor Pembimbing Sekolah (40%) */}
                                <div className="p-5 rounded-2xl bg-muted/40 border border-border space-y-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="flex size-9 items-center justify-center rounded-xl bg-[#181A20] text-[#D2F442] font-black">
                                                <FontAwesomeIcon icon={faChalkboardUser} className="size-4" />
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-black uppercase text-muted-foreground">
                                                    Asesmen Sekolah (40%)
                                                </div>
                                                <div className="text-sm font-extrabold text-foreground">
                                                    {application.supervisor?.teacher?.user?.name || 'Guru Pembimbing'}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <div className="text-2xl font-black text-foreground">
                                                {hasTeacherGrade ? Number(grade?.teacher_grade).toFixed(1) : '-'}
                                            </div>
                                            <div className="text-[10px] text-muted-foreground font-bold">Skala 0–100</div>
                                        </div>
                                    </div>

                                    {grade?.teacher_notes && (
                                        <div className="pt-2 border-t border-border/80">
                                            <span className="text-[10px] font-black uppercase text-muted-foreground">Catatan Guru Pembimbing:</span>
                                            <div className="text-xs text-foreground mt-1">
                                                <RichTextContent content={grade.teacher_notes} />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* DETAIL PENEMPATAN & PEMBIMBING */}
                        <div className="bg-card rounded-3xl p-6 md:p-8 border border-border shadow-xs space-y-4">
                            <h3 className="text-sm font-black uppercase tracking-wider text-muted-foreground">
                                Informasi Penempatan PKL
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                                <div className="space-y-1">
                                    <span className="text-muted-foreground font-medium">Perusahaan Mitra:</span>
                                    <div className="font-extrabold text-foreground">{application.industry.name}</div>
                                    <div className="text-muted-foreground">{application.industry.address}, {application.industry.city}</div>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-muted-foreground font-medium">Jadwal Pelaksanaan:</span>
                                    <div className="font-extrabold text-foreground">
                                        {formatDateIndo(application.start_date)} s/d {formatDateIndo(application.end_date)}
                                    </div>
                                    <div className="text-muted-foreground">Pembimbing Lapangan: {application.supervisor?.industrySupervisor?.user?.name || '-'}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
