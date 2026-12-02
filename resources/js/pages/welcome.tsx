import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import {
    faArrowRight,
    faAward,
    faBriefcase,
    faChevronDown,
    faClipboardList,
    faGraduationCap,
    faRightToBracket,
    faSchool,
    faUserPlus,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    SchoolToWorkIllustration,
    StepAccountIllustration,
    StepBiodataIllustration,
    StepDocumentsIllustration,
    StepTrackIllustration,
} from '@/components/landing/ppdb-illustrations';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { dashboard, login, register } from '@/routes';
import { apply } from '@/routes/ppdb';
import { LayoutGrid, type LayoutGridCard } from '@/components/ui/layout-grid';

const ppdbGuideCards: LayoutGridCard[] = [
    {
        id: 1,
        alt: 'Buat akun calon siswa',
        className: 'md:col-span-2 md:row-span-2',
        illustration: <StepAccountIllustration />,
        content: <p>Daftarkan akun dengan nama dan alamat email aktif. Akun ini digunakan untuk masuk ke portal pendaftaran PPDB.</p>,
    },
    {
        id: 2,
        alt: 'Lengkapi biodata',
        className: 'md:col-span-1',
        illustration: <StepBiodataIllustration />,
        content: <p>Isi biodata calon siswa dengan teliti dan pilih program keahlian yang tersedia pada formulir.</p>,
    },
    {
        id: 3,
        alt: 'Unggah dokumen persyaratan',
        className: 'md:col-span-1',
        illustration: <StepDocumentsIllustration />,
        content: <p>Unggah dokumen yang diminta melalui tab Dokumen di portal. Pastikan berkas dapat dibaca dengan jelas.</p>,
    },
    {
        id: 4,
        alt: 'Kirim dan pantau pendaftaran',
        className: 'md:col-span-2',
        illustration: <StepTrackIllustration />,
        content: <p>Simpan biodata, kirim formulir untuk verifikasi, lalu pantau status pendaftaran melalui akun calon siswa.</p>,
    },
];

const features = [
    {
        number: '01',
        icon: faGraduationCap,
        title: 'PPDB Online Terintegrasi',
        description:
            'Pendaftaran calon siswa baru, unggah berkas persyaratan, pengumuman hasil seleksi, dan konversi otomatis menjadi data siswa aktif.',
        tone: 'bg-[#e8f276]',
    },
    {
        number: '02',
        icon: faBriefcase,
        title: 'Monitoring & Jurnal PKL',
        description:
            'Pengajuan penempatan industri mitra, presensi harian siswa, logbook kegiatan, serta validasi langsung oleh Guru dan Pembimbing DUDI.',
        tone: 'bg-[#d6e9f6]',
    },
    {
        number: '03',
        icon: faAward,
        title: 'Asesmen & Sertifikat',
        description:
            'Penilaian gabungan pembimbing industri dan guru, lengkap dengan sertifikat PKL serta transkrip nilai resmi.',
        tone: 'bg-[#f5dfcc]',
    },
];

export default function Welcome() {
    const [hasScrolled, setHasScrolled] = useState(false);
    const { auth, school } = usePage().props as {
        auth?: { user?: { name: string } | null };
        school?: { name?: string; system_name?: string };
    };

    const schoolName = school?.name || 'SMK Islam Terpadu Ar-Risalah Cariu';

    useEffect(() => {
        const updateScrollState = () => setHasScrolled(window.scrollY > 24);
        updateScrollState();
        window.addEventListener('scroll', updateScrollState, { passive: true });
        return () => window.removeEventListener('scroll', updateScrollState);
    }, []);

    return (
        <>
            <Head title={`SIARISA — ${schoolName}`} />
            <div className="landing-page min-h-screen bg-[#f5f5f1] text-[#171a20]">
                <header className={`fixed inset-x-0 top-0 z-30 border-b transition-all duration-300 ${hasScrolled ? 'border-black/5 bg-[#f5f5f1]/85 text-[#171a20] shadow-sm backdrop-blur-xl' : 'border-transparent bg-transparent text-white'}`}>
                    <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
                        <a href="#home" className="flex min-w-0 items-center gap-3">
                            <span className={`flex size-10 shrink-0 items-center justify-center rounded-2xl p-1 ${hasScrolled ? 'bg-white shadow-xs ring-1 ring-black/10' : 'bg-white/95 shadow-sm'}`}>
                                <img src="/images/logo-ar-risalah.png" alt="Logo SMK IT Ar-Risalah Cariu" className="size-8 object-contain" />
                            </span>
                            <span className="min-w-0">
                                <span className="block text-sm font-black tracking-[0.16em]">SIARISA</span>
                                <span className={`block max-w-[220px] truncate text-[11px] sm:max-w-none ${hasScrolled ? 'text-[#74777c]' : 'text-white/70'}`}>{schoolName}</span>
                            </span>
                        </a>

                        <nav className="flex items-center gap-2">
                            <a href="#panduan-ppdb" className={`hidden px-4 py-2 text-sm font-semibold transition md:inline-flex ${hasScrolled ? 'text-[#55595f] hover:text-black' : 'text-white/85 hover:text-white'}`}>Panduan PPDB</a>
                            <a href="#layanan" className={`hidden px-4 py-2 text-sm font-semibold transition sm:inline-flex ${hasScrolled ? 'text-[#55595f] hover:text-black' : 'text-white/85 hover:text-white'}`}>Layanan</a>
                            {auth?.user ? (
                                <Link href={dashboard()} className="inline-flex items-center gap-2 rounded-full bg-[#171a20] px-5 py-3 text-sm font-bold text-white transition hover:bg-black">
                                    Dashboard <FontAwesomeIcon icon={faArrowRight} className="size-3 text-[#d2f442]" />
                                </Link>
                            ) : (
                                <>
                                    <DropdownMenu modal={false}>
                                        <DropdownMenuTrigger asChild>
                                            <button
                                                type="button"
                                                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 sm:px-5 sm:py-3 text-sm font-bold transition outline-none focus:outline-none focus-visible:outline-none cursor-pointer ${hasScrolled ? 'text-[#55595f] hover:bg-black/5 hover:text-[#171a20] data-[state=open]:bg-black/5 data-[state=open]:text-[#171a20]' : 'text-white/90 hover:bg-white/15 hover:text-white data-[state=open]:bg-white/15 data-[state=open]:text-white'}`}
                                            >
                                                <FontAwesomeIcon icon={faRightToBracket} className="size-3.5" />
                                                <span>Masuk</span>
                                                <FontAwesomeIcon icon={faChevronDown} className="size-3 opacity-75" />
                                            </button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-64 rounded-2xl border-0 p-1.5 shadow-xl">
                                            <DropdownMenuLabel className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                                Pilih Portal Login
                                            </DropdownMenuLabel>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem asChild className="rounded-xl p-2.5 cursor-pointer">
                                                <Link href="/ppdb/login" className="flex items-start gap-3">
                                                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#d2f442]/30 text-[#171a20]">
                                                        <FontAwesomeIcon icon={faGraduationCap} className="size-3.5" />
                                                    </span>
                                                    <div>
                                                        <span className="block text-xs font-extrabold text-foreground">
                                                            Portal PPDB (Calon Siswa)
                                                        </span>
                                                        <span className="block text-[11px] text-muted-foreground">
                                                            Formulir, berkas &amp; pengumuman
                                                        </span>
                                                    </div>
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem asChild className="rounded-xl p-2.5 cursor-pointer">
                                                <Link href={login()} className="flex items-start gap-3">
                                                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                                                        <FontAwesomeIcon icon={faSchool} className="size-3.5" />
                                                    </span>
                                                    <div>
                                                        <span className="block text-xs font-extrabold text-foreground">
                                                            Portal PKL &amp; Sekolah
                                                        </span>
                                                        <span className="block text-[11px] text-muted-foreground">
                                                            Siswa PKL, Guru, DUDI &amp; Admin
                                                        </span>
                                                    </div>
                                                </Link>
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>

                                    <Link href={register()} className="inline-flex items-center gap-2 rounded-full bg-[#d2f442] px-5 py-3 text-sm font-extrabold text-[#171a20] transition hover:bg-[#c6e533]">
                                        <FontAwesomeIcon icon={faUserPlus} className="size-3.5" /> Daftar PPDB
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                <main id="home" className="flex flex-col gap-20 pb-16 pt-0 lg:gap-28">
                    <section className="relative isolate h-screen w-full overflow-hidden bg-[#142c47] text-white">
                        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_35%,rgba(96,169,207,.75),transparent_37%),radial-gradient(ellipse_at_67%_90%,rgba(35,111,155,.8),transparent_44%),linear-gradient(125deg,#10233c_5%,#174b70_65%,#79b9d0)]" />
                        <div className="absolute -right-20 top-24 -z-10 size-[430px] rounded-full border border-white/15 sm:right-[4%] sm:top-10 sm:size-[560px]" />
                        <div className="absolute right-[8%] top-36 -z-10 size-[310px] rounded-full border border-white/15 sm:right-[12%] sm:top-28 sm:size-[420px]" />
                        <div className="absolute -bottom-24 right-[8%] -z-10 h-[360px] w-[52%] rotate-[-18deg] rounded-[50%] border-[28px] border-white/10 sm:h-[430px]" />

                        <div className="mx-auto flex h-full max-w-7xl flex-col justify-between px-6 pb-7 pt-28 sm:px-10 sm:pb-10 lg:px-16 lg:pb-12">
                            <div className="flex justify-end">
                                <span className="text-[10px] font-semibold tracking-[0.18em] text-white/65 sm:text-xs">AR-RISALAH · CARIU</span>
                            </div>

                            <div className="relative z-10 max-w-3xl py-8 sm:py-12">
                                <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-white/65 sm:text-xs">Belajar. Bertumbuh. Berkarya.</p>
                                <h1 className="landing-display max-w-4xl text-[clamp(3.6rem,10vw,8.5rem)] leading-[0.86] tracking-[-0.055em]">
                                    MASA DEPAN<span className="text-[#d2f442]"> DIMULAI</span> DI SINI.
                                </h1>
                                <div className="mt-8 grid max-w-2xl gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
                                    <p className="max-w-md text-xs leading-6 text-white/75 sm:text-sm sm:leading-7">
                                        Portal PPDB dan PKL {schoolName}.
                                    </p>
                                    <div className="flex flex-wrap gap-3">
                                        {auth?.user ? (
                                            <Link href={dashboard()} className="inline-flex items-center gap-3 rounded-full bg-[#d2f442] px-6 py-4 text-sm font-extrabold text-[#171a20] transition hover:bg-[#c6e533]">
                                                Masuk ke Dashboard <FontAwesomeIcon icon={faArrowRight} className="size-3.5" />
                                            </Link>
                                        ) : (
                                            <>
                                                <Link href={register()} className="inline-flex items-center gap-3 rounded-full bg-[#d2f442] px-6 py-4 text-sm font-extrabold text-[#171a20] transition hover:bg-[#c6e533]">
                                                    <FontAwesomeIcon icon={faClipboardList} className="size-4" /> Daftar PPDB
                                                </Link>
                                                <Link href={login()} aria-label="Masuk ke SIARISA" className="inline-flex size-[52px] items-center justify-center rounded-full border border-white/30 bg-white/10 text-white transition hover:bg-white/20 sm:hidden">
                                                    <FontAwesomeIcon icon={faRightToBracket} className="size-4" />
                                                </Link>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-end justify-between gap-4 border-t border-white/20 pt-4">
                                <span className="text-[10px] font-semibold tracking-[0.12em] text-white/65">PPDB <span className="mx-1 text-[#d2f442]">·</span> PKL</span>
                                <span className="landing-mono text-right text-2xl text-white/80 sm:text-4xl">SIARISA<span className="text-[#d2f442]">®</span></span>
                            </div>
                        </div>
                    </section>

                    <section className="mx-auto grid w-full max-w-7xl items-center gap-8 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
                        <div className="order-2 overflow-hidden rounded-[2rem] shadow-lg lg:order-1">
                            <SchoolToWorkIllustration />
                        </div>
                        <div className="order-1 lg:order-2">
                            <span className="landing-mono mb-4 inline-flex items-center gap-2 text-xs tracking-[0.14em] text-[#5d7422]">BELAJAR & BERKARYA</span>
                            <h2 className="landing-display max-w-xl text-4xl leading-[0.98] tracking-[-0.035em] sm:text-6xl">DARI SEKOLAH, MENUJU DUNIA KERJA.</h2>
                            <p className="mt-5 max-w-lg text-sm leading-7 text-[#696d72] sm:text-base">SIARISA menghubungkan layanan PPDB dan kegiatan PKL dalam satu portal untuk siswa, guru, dan mitra industri.</p>
                            <a href="#layanan" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#31461b] transition hover:text-black">Jelajahi layanan <FontAwesomeIcon icon={faArrowRight} className="size-3" /></a>
                        </div>
                    </section>

                    <section id="panduan-ppdb" className="mx-auto w-full max-w-7xl px-5 sm:px-8">
                        <div className="mb-8 flex flex-col justify-between gap-5 sm:mb-10 sm:flex-row sm:items-end">
                            <div>
                                <span className="landing-mono mb-4 inline-flex items-center gap-2 text-xs tracking-[0.14em] text-[#5d7422]">PANDUAN PENDAFTARAN</span>
                                <h2 className="landing-display max-w-2xl text-4xl leading-[0.98] tracking-[-0.035em] sm:text-6xl">MULAI PPDB DENGAN MUDAH.</h2>
                                <p className="mt-4 max-w-xl text-sm leading-6 text-[#696d72]">Ikuti empat langkah berikut untuk mengirim pendaftaran calon siswa.</p>
                            </div>
                            <Link href={auth?.user ? apply() : register()} className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#d2f442] px-5 py-3 text-sm font-extrabold text-[#171a20] transition hover:bg-[#c6e533] sm:self-auto">
                                Mulai Pendaftaran <FontAwesomeIcon icon={faArrowRight} className="size-3" />
                            </Link>
                        </div>
                        <LayoutGrid cards={ppdbGuideCards} />
                    </section>

                    <section id="layanan" className="mx-auto grid w-full max-w-7xl gap-10 px-5 lg:grid-cols-[0.85fr_1.15fr] lg:items-end sm:px-8">
                        <div>
                            <span className="landing-mono mb-4 inline-flex items-center gap-2 text-xs tracking-[0.14em] text-[#5d7422]"><span className="size-2 rounded-full bg-[#a9c82e]" /> LAYANAN TERPADU · 01—03</span>
                            <h2 className="landing-display max-w-xl text-5xl leading-[0.95] tracking-[-0.04em] sm:text-7xl">SATU LANGKAH, <span className="text-[#9a9ea4]">LEBIH TERARAH.</span></h2>
                        </div>
                        <p className="max-w-xl pb-1 text-sm leading-7 text-[#696d72] sm:text-base">
                            Proses pendidikan dan administrasi sekolah terhubung dalam satu tempat yang mudah diakses siswa, guru, dan mitra industri.
                        </p>
                    </section>

                    <section className="mx-auto grid w-full max-w-7xl gap-4 px-5 md:grid-cols-3 sm:px-8">
                        {features.map((feature) => (
                            <article key={feature.number} className="group flex min-h-[290px] flex-col rounded-[1.75rem] border border-black/[0.06] bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/[0.06] sm:p-8">
                                <div className="flex items-start justify-between">
                                    <span className={`flex size-12 items-center justify-center rounded-2xl ${feature.tone} text-[#171a20]`}>
                                        <FontAwesomeIcon icon={feature.icon} className="size-5" />
                                    </span>
                                    <span className="landing-mono text-sm text-[#a0a3a7]">{feature.number} / 03</span>
                                </div>
                                <h3 className="landing-display mt-10 text-3xl leading-tight tracking-[-0.025em]">{feature.title}</h3>
                                <p className="mt-3 text-sm leading-6 text-[#74777c]">{feature.description}</p>
                                <span className="mt-auto pt-6 text-xs font-bold uppercase tracking-[0.12em] text-[#697b31]">Terhubung dalam SIARISA <FontAwesomeIcon icon={faArrowRight} className="ml-1 size-3 transition-transform group-hover:translate-x-1" /></span>
                            </article>
                        ))}
                    </section>
                </main>

                <footer className="border-t border-black/10 px-5 py-7 text-center text-xs text-[#74777c]">
                    <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-2 sm:flex-row">
                        <img src="/images/logo-ar-risalah.png" alt="Logo Sekolah" className="size-6 object-contain" />
                        <span>&copy; {new Date().getFullYear()} {schoolName} <span className="mx-2 text-[#a9c82e]">•</span> Sistem Informasi SIARISA</span>
                    </div>
                </footer>
            </div>
        </>
    );
}
