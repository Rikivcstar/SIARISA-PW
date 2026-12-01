import { Head, Link, usePage } from '@inertiajs/react';
import {
    faArrowRight,
    faAward,
    faBriefcase,
    faBullhorn,
    faClipboardList,
    faGraduationCap,
    faRightToBracket,
    faSchool,
    faUserPlus,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import AppLogoIcon from '@/components/app-logo-icon';
import { dashboard, login, register } from '@/routes';

export default function Welcome() {
    const { auth, school } = usePage().props as {
        auth?: { user?: { name: string } | null };
        school?: { name?: string; system_name?: string };
    };

    const schoolName = school?.name || 'SMK Islam Terpadu Ar-Risalah Cariu';

    return (
        <>
            <Head title={`SIARISA — ${schoolName}`} />

            <div className="min-h-screen bg-background text-foreground flex flex-col">
                {/* Navbar */}
                <header className="border-b border-border bg-card/70 backdrop-blur-md sticky top-0 z-30">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="flex size-9 items-center justify-center rounded-xl bg-[#181A20] text-[#D2F442] shadow-xs">
                                <AppLogoIcon className="size-5 fill-current" />
                            </div>
                            <div>
                                <div className="text-sm font-black tracking-tight text-foreground leading-none">
                                    SIARISA
                                </div>
                                <div className="text-[11px] font-medium text-muted-foreground mt-0.5">
                                    {schoolName}
                                </div>
                            </div>
                        </div>

                        <nav className="flex items-center gap-2.5">
                            {auth?.user ? (
                                <Link
                                    href={dashboard()}
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#181A20] hover:bg-black px-4 py-2 text-xs font-extrabold text-white transition-colors"
                                >
                                    <span>Buka Dashboard</span>
                                    <FontAwesomeIcon icon={faArrowRight} className="size-3 text-[#D2F442]" />
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={login()}
                                        className="inline-flex items-center gap-2 rounded-xl border border-border bg-card hover:bg-muted px-4 py-2 text-xs font-bold text-foreground transition-colors"
                                    >
                                        <FontAwesomeIcon icon={faRightToBracket} className="size-3.5" />
                                        <span>Masuk</span>
                                    </Link>
                                    <Link
                                        href={register()}
                                        className="inline-flex items-center gap-2 rounded-xl bg-[#D2F442] hover:bg-[#c4e83a] px-4 py-2 text-xs font-extrabold text-[#181A20] transition-colors"
                                    >
                                        <FontAwesomeIcon icon={faUserPlus} className="size-3.5" />
                                        <span>Daftar PPDB</span>
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                {/* Hero */}
                <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-12 md:py-20 flex flex-col gap-12">
                    <div className="rounded-3xl bg-[#181A20] text-white p-8 md:p-12 relative overflow-hidden shadow-lg">
                        <div className="max-w-2xl relative z-10">
                            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-[#D2F442] mb-5">
                                <FontAwesomeIcon icon={faSchool} className="size-3.5" />
                                <span>Sistem Informasi Manajemen PKL & PPDB Terintegrasi</span>
                            </span>

                            <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
                                Portal Akademik Digital <span className="text-[#D2F442]">SIARISA</span>
                            </h1>

                            <p className="mt-4 text-sm md:text-base text-[#9CA3AF] leading-relaxed">
                                Platform terpadu {schoolName} untuk Penerimaan Peserta Didik Baru (PPDB Online) serta pengelolaan Praktik Kerja Lapangan (PKL) mulai dari pengajuan DUDI, presensi, jurnal kegiatan, hingga sertifikat kompetensi.
                            </p>

                            <div className="mt-8 flex flex-wrap items-center gap-3">
                                {auth?.user ? (
                                    <Link
                                        href={dashboard()}
                                        className="inline-flex items-center gap-2 rounded-2xl bg-[#D2F442] hover:bg-[#c4e83a] px-6 py-3.5 text-sm font-extrabold text-[#181A20] transition-colors"
                                    >
                                        <span>Masuk ke Dashboard</span>
                                        <FontAwesomeIcon icon={faArrowRight} className="size-3.5" />
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href={register()}
                                            className="inline-flex items-center gap-2 rounded-2xl bg-[#D2F442] hover:bg-[#c4e83a] px-6 py-3.5 text-sm font-extrabold text-[#181A20] transition-colors"
                                        >
                                            <FontAwesomeIcon icon={faClipboardList} className="size-4" />
                                            <span>Daftar Calon Siswa (PPDB)</span>
                                        </Link>
                                        <Link
                                            href={login()}
                                            className="inline-flex items-center gap-2 rounded-2xl bg-white/10 hover:bg-white/15 px-6 py-3.5 text-sm font-bold text-white transition-colors"
                                        >
                                            <FontAwesomeIcon icon={faRightToBracket} className="size-4" />
                                            <span>Login Siswa / Guru / DUDI</span>
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Feature Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
                            <div className="flex size-10 items-center justify-center rounded-xl bg-[#D2F442]/20 text-foreground dark:text-[#D2F442] mb-4">
                                <FontAwesomeIcon icon={faGraduationCap} className="size-5" />
                            </div>
                            <h2 className="text-base font-black text-foreground">PPDB Online Terintegrasi</h2>
                            <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                                Pendaftaran calon siswa baru, unggah berkas persyaratan, pengumuman hasil seleksi, dan konversi otomatis menjadi data siswa aktif.
                            </p>
                        </div>

                        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
                            <div className="flex size-10 items-center justify-center rounded-xl bg-muted text-foreground mb-4">
                                <FontAwesomeIcon icon={faBriefcase} className="size-5" />
                            </div>
                            <h2 className="text-base font-black text-foreground">Monitoring & Jurnal PKL</h2>
                            <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                                Pengajuan penempatan industri mitra, presensi harian siswa, logbook kegiatan, serta validasi langsung oleh Guru dan Pembimbing DUDI.
                            </p>
                        </div>

                        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
                            <div className="flex size-10 items-center justify-center rounded-xl bg-muted text-foreground mb-4">
                                <FontAwesomeIcon icon={faAward} className="size-5" />
                            </div>
                            <h2 className="text-base font-black text-foreground">Asesmen & Sertifikat PDF</h2>
                            <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                                Penilaian gabungan (60% Pembimbing Industri & 40% Guru Pembimbing) dilengkapi unduhan sertifikat PKL dan transkrip nilai resmi.
                            </p>
                        </div>
                    </div>
                </main>

                <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
                    &copy; {new Date().getFullYear()} {schoolName} &bull; Sistem Informasi SIARISA
                </footer>
            </div>
        </>
    );
}
