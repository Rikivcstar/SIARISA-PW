import { Head, Link, usePage } from "@inertiajs/react";
import {
    Award,
    BellRing,
    BriefcaseBusiness,
    Building2,
    CheckCircle2,
    Database,
    FileSpreadsheet,
    GraduationCap,
    ShieldCheck,
    Users,
} from "lucide-react";
import { useEffect, useRef } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { A11y, EffectFade, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";
import {
    faArrowLeft,
    faArrowRight,
    faAward,
    faBriefcase,
    faChevronDown,
    faClipboardList,
    faGraduationCap,
    faRightToBracket,
    faSchool,
    faUserPlus,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import GeometricBackground from "@/components/geometric-background";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { dashboard, login, register } from "@/routes";
import { apply } from "@/routes/ppdb";
import { LayoutGrid, type LayoutGridCard } from "@/components/ui/layout-grid";
import {
    FeatureSteps,
    type FeatureStep,
} from "@/components/ui/feature-section";
import {
    Feature108,
    type Feature108Tab,
} from "@/components/ui/shadcnblocks-com-feature108";
import DoodleCrewFooter, {
    type CrewMember,
} from "@/components/ui/doodle-crew-footer";

const footerCrew: CrewMember[] = [
    {
        kind: "yeti",
        letter: 0,
        seat: "front",
        offset: -0.32,
        name: "Sahabat SIARISA",
        says: "Siap mulai perjalananmu?",
    },
    {
        kind: "bird",
        letter: 1,
        seat: "top",
        offset: 0.02,
        name: "Pip",
        says: "Jurnal PKL jangan lupa!",
    },
    {
        kind: "mushroom",
        letter: 2,
        seat: "front",
        offset: 0.12,
        scale: 0.95,
        name: "Morel",
        says: "Tetap semangat belajar!",
    },
    {
        kind: "kid",
        letter: 3,
        seat: "top",
        offset: -0.05,
        name: "Juno",
        says: "Guru dan mitra siap mendampingi.",
    },
    {
        kind: "ghost",
        letter: 4,
        seat: "behind",
        offset: 0,
        name: "Boo",
        says: "Pantau progresmu di SIARISA.",
    },
    {
        kind: "cat",
        letter: 5,
        seat: "front",
        offset: 0.42,
        flip: true,
        name: "Patch",
        says: "Sampai jumpa di portal!",
    },
];

const welcomeSlides = [
    {
        src: "/images/slider4.png",
        alt: "Ilustrasi kampus sekolah dengan lingkungan belajar modern",
        headline: "Masa depanmu",
        highlight: "dimulai di sini.",
        description:
            "Temukan lingkungan belajar yang mendukungmu untuk bertumbuh, memilih keahlian, dan menyiapkan langkah berikutnya.",
    },
    {
        src: "/images/slider5.png",
        alt: "Ilustrasi siswa SMK belajar dan mengembangkan keterampilan",
        headline: "Kembangkan potensi.",
        highlight: "Raih prestasi.",
        description:
            "Mulai perjalanan sebagai siswa baru dan bangun keterampilan bersama keluarga besar {school}.",
    },
    {
        src: "/images/slider3.png",
        alt: "Ilustrasi perjalanan belajar dan meraih prestasi",
        headline: "Belajar dengan tujuan.",
        highlight: "Siap berkarya.",
        description:
            "Dari proses belajar hingga pengalaman PKL, SIARISA membantu setiap langkahmu lebih terarah.",
    },
];

const ppdbGuideCards: LayoutGridCard[] = [
    {
        id: 1,
        alt: "Buat akun calon siswa",
        className: "md:col-span-2 md:row-span-2",
        thumbnail: "/images/ppdb-step-1.jpg",
        content: (
            <p>
                Daftarkan akun dengan nama dan alamat email aktif. Akun ini
                digunakan untuk masuk ke portal pendaftaran PPDB.
            </p>
        ),
    },
    {
        id: 2,
        alt: "Lengkapi biodata",
        className: "md:col-span-1",
        thumbnail: "/images/ppdb-step-2.jpg",
        content: (
            <p>
                Isi biodata calon siswa dengan teliti dan pilih program keahlian
                yang tersedia pada formulir.
            </p>
        ),
    },
    {
        id: 3,
        alt: "Unggah dokumen persyaratan",
        className: "md:col-span-1 md:row-span-2",
        thumbnail: "/images/ppdb-step-3.jpg",
        content: (
            <p>
                Unggah dokumen yang diminta melalui tab Dokumen di portal.
                Pastikan berkas dapat dibaca dengan jelas.
            </p>
        ),
    },
    {
        id: 4,
        alt: "Kirim dan pantau pendaftaran",
        className: "md:col-span-2",
        thumbnail: "/images/ppdb-step-4.jpg",
        content: (
            <p>
                Simpan biodata, kirim formulir untuk verifikasi, lalu pantau
                status pendaftaran melalui akun calon siswa.
            </p>
        ),
    },
];

const featureTabs: Feature108Tab[] = [
    {
        value: "ppdb",
        icon: <GraduationCap className="h-auto w-4 shrink-0" />,
        label: "PPDB Online Terintegrasi",
        content: {
            badge: "Layanan 01 · PPDB",
            title: "Pendaftaran calon siswa baru dalam satu portal.",
            description:
                "Pendaftaran calon siswa baru, unggah berkas persyaratan, pengumuman hasil seleksi, hingga konversi otomatis menjadi data siswa aktif tanpa input ulang.",
            buttonText: "Daftar PPDB Sekarang",
            buttonHref: "/register",
            imageSrc:
                "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80",
            imageAlt: "Siswa mendaftar melalui portal PPDB SIARISA",
        },
    },
    {
        value: "pkl",
        icon: <BriefcaseBusiness className="h-auto w-4 shrink-0" />,
        label: "Monitoring & Jurnal PKL",
        content: {
            badge: "Layanan 02 · PKL",
            title: "Pantau presensi dan logbook kegiatan harian.",
            description:
                "Pengajuan penempatan industri mitra, absensi harian dengan foto & lokasi, jurnal kegiatan terstruktur, serta validasi langsung oleh Guru dan Pembimbing DUDI.",
            buttonText: "Masuk Portal PKL",
            buttonHref: "/login",
            imageSrc:
                "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=80",
            imageAlt: "Kegiatan praktik kerja lapangan di industri mitra",
        },
    },
    {
        value: "sertifikat",
        icon: <Award className="h-auto w-4 shrink-0" />,
        label: "Asesmen & Sertifikat",
        content: {
            badge: "Layanan 03 · Evaluasi",
            title: "Penilaian transparan hingga sertifikat resmi.",
            description:
                "Penilaian gabungan pembimbing industri dan guru pembimbing sekolah, lengkap dengan rekapitulasi nilai, buku logbook, dan sertifikat PKL resmi.",
            buttonText: "Cek Portal Siswa",
            buttonHref: "/login",
            imageSrc:
                "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80",
            imageAlt: "Evaluasi capaian PKL dan sertifikat resmi",
        },
    },
];

const pklJourneySteps: FeatureStep[] = [
    {
        step: "Langkah 01",
        title: "Ajukan tempat PKL",
        content:
            "Siswa mengirim permohonan penempatan industri mitra dan memantau proses verifikasi berjenjang dari sekolah.",
        image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=80",
    },
    {
        step: "Langkah 02",
        title: "Catat kegiatan harian",
        content:
            "Presensi harian dengan foto & lokasi serta jurnal kegiatan terstruktur tersimpan dalam satu portal selama masa praktik.",
        image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=80",
    },
    {
        step: "Langkah 03",
        title: "Dapatkan bimbingan",
        content:
            "Guru pembimbing dan pembimbing industri dapat meninjau jurnal serta memantau perkembangan siswa secara berkala.",
        image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=80",
    },
    {
        step: "Langkah 04",
        title: "Lihat hasil & sertifikat PKL",
        content:
            "Penilaian industri dan sekolah dirangkum otomatis sebagai nilai akhir, buku logbook, dan sertifikat resmi PKL.",
        image: "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=1000&q=80",
    },
];

export default function Welcome() {
    const heroSwiper = useRef<SwiperInstance | null>(null);
    const { auth, school } = usePage().props as {
        auth?: { user?: { name: string } | null };
        school?: { name?: string; system_name?: string };
    };

    const schoolName = school?.name || "SMK Islam Terpadu Ar-Risalah Cariu";

    useEffect(() => {
        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        ).matches;

        const timer = window.setInterval(() => {
            if (heroSwiper.current && !heroSwiper.current.destroyed) {
                heroSwiper.current.slideNext(reducedMotion ? 0 : 850);
            }
        }, 6000);

        return () => window.clearInterval(timer);
    }, []);

    return (
        <>
            <Head title={`SIARISA · ${schoolName}`} />
            <div className="landing-page min-h-screen bg-[#f5f7f0] text-[#171a20]">
                <main id="home" className="flex flex-col pt-0">
                    <section
                        id="welcome-hero"
                        className="relative isolate h-screen h-[100svh] w-full overflow-hidden bg-[#dce9ee]"
                    >
                        <header className="absolute inset-x-4 top-4 z-30 mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-2 sm:inset-x-7 sm:top-6 sm:h-[66px] sm:gap-4 lg:inset-x-10">
                            <a
                                href="#home"
                                className="flex min-w-0 items-center gap-2.5 sm:gap-3"
                            >
                                <img
                                    src="/images/logo-ar-risalah.png"
                                    alt="Logo SMK IT Ar-Risalah Cariu"
                                    className="size-32 object-contain sm:size-9"
                                />

                                <span className="hidden min-w-0 text-[#d1ff07] drop-shadow-[2px_4px_rgba(0,0,0,0.9)] sm:block">
                                    <span className="block text-[16px] font-extrabold uppercase tracking-[0.16em]">
                                        SIARISA
                                    </span>
                                    <span className="block max-w-[210px] truncate text-[10px] text-slate-200 drop-shadow-[0_6px_1px_rgba(0,0,0,0.1)]">
                                        {schoolName}
                                    </span>
                                </span>
                            </a>

                            <nav
                                aria-label="Navigasi utama"
                                className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-0.5 rounded-full border border-white/15 bg-[#101318]/90 p-1 text-white shadow-xl shadow-black/20 backdrop-blur-xl lg:flex"
                            >
                                <a
                                    href="#panduan-ppdb"
                                    className="rounded-full px-4 py-2.5 text-[11px] font-semibold text-white/75 transition hover:bg-white/10 hover:text-white md:px-5 md:text-xs"
                                >
                                    Panduan
                                </a>
                                <a
                                    href="#layanan"
                                    className="rounded-full bg-[#d2f442] px-4 py-2.5 text-[11px] font-extrabold text-[#171a20] md:px-5 md:text-xs"
                                >
                                    Layanan
                                </a>
                                <a
                                    href="#layanan-pkl"
                                    className="rounded-full px-4 py-2.5 text-[11px] font-semibold text-white/75 transition hover:bg-white/10 hover:text-white md:px-5 md:text-xs"
                                >
                                    Alur PKL
                                </a>
                            </nav>

                            <nav
                                aria-label="Akses portal"
                                className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2"
                            >
                                {auth?.user ? (
                                    <Link
                                        href={dashboard()}
                                        className="inline-flex items-center gap-2 rounded-full bg-[#171a20] px-3.5 py-2.5 text-[11px] font-bold text-white transition hover:bg-black sm:px-5 sm:py-3 sm:text-xs"
                                    >
                                        <span>Dashboard</span>
                                        <FontAwesomeIcon
                                            icon={faArrowRight}
                                            className="size-3 text-[#d2f442]"
                                        />
                                    </Link>
                                ) : (
                                    <>
                                        <DropdownMenu modal={false}>
                                            <DropdownMenuTrigger asChild>
                                                <button
                                                    type="button"
                                                    className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/95 px-3 py-2.5 text-[11px] font-bold text-[#171a20] shadow-sm transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a8c42d] sm:gap-2 sm:px-4 sm:py-3 sm:text-xs"
                                                >
                                                    <FontAwesomeIcon
                                                        icon={faRightToBracket}
                                                        className="size-3"
                                                    />
                                                    <span>Masuk</span>
                                                    <FontAwesomeIcon
                                                        icon={faChevronDown}
                                                        className="size-2.5 opacity-60"
                                                    />
                                                </button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent
                                                align="end"
                                                className="w-64 rounded-2xl border-0 p-1.5 shadow-xl"
                                            >
                                                <DropdownMenuLabel className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                                    Pilih Portal Login
                                                </DropdownMenuLabel>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem
                                                    asChild
                                                    className="rounded-xl p-2.5 cursor-pointer"
                                                >
                                                    <Link
                                                        href="/ppdb/login"
                                                        className="flex items-start gap-3"
                                                    >
                                                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#d2f442]/30 text-[#171a20]">
                                                            <FontAwesomeIcon
                                                                icon={
                                                                    faGraduationCap
                                                                }
                                                                className="size-3.5"
                                                            />
                                                        </span>
                                                        <div>
                                                            <span className="block text-xs font-extrabold text-foreground">
                                                                Portal PPDB
                                                                (Calon Siswa)
                                                            </span>
                                                            <span className="block text-[11px] text-muted-foreground">
                                                                Formulir, berkas
                                                                &amp; pengumuman
                                                            </span>
                                                        </div>
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    asChild
                                                    className="rounded-xl p-2.5 cursor-pointer"
                                                >
                                                    <Link
                                                        href={login()}
                                                        className="flex items-start gap-3"
                                                    >
                                                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                                                            <FontAwesomeIcon
                                                                icon={faSchool}
                                                                className="size-3.5"
                                                            />
                                                        </span>
                                                        <div>
                                                            <span className="block text-xs font-extrabold text-foreground">
                                                                Portal PKL &amp;
                                                                Sekolah
                                                            </span>
                                                            <span className="block text-[11px] text-muted-foreground">
                                                                Siswa PKL, Guru,
                                                                DUDI &amp; Admin
                                                            </span>
                                                        </div>
                                                    </Link>
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>

                                        <Link
                                            href={register()}
                                            className="inline-flex items-center gap-1.5 rounded-full bg-[#d2f442] px-3.5 py-2.5 text-[11px] font-extrabold text-[#171a20] transition hover:bg-[#c6e533] sm:gap-2 sm:px-5 sm:py-3 sm:text-xs"
                                        >
                                            <FontAwesomeIcon
                                                icon={faUserPlus}
                                                className="size-3"
                                            />{" "}
                                            <span>Daftar</span>
                                        </Link>
                                    </>
                                )}
                            </nav>
                        </header>

                        <Swiper
                            modules={[A11y, EffectFade, Pagination]}
                            effect="fade"
                            fadeEffect={{ crossFade: true }}
                            pagination={{ clickable: true }}
                            loop
                            speed={850}
                            a11y={{ enabled: true }}
                            onSwiper={(swiper) => {
                                heroSwiper.current = swiper;
                            }}
                            className="welcome-hero-swiper absolute inset-0 z-0 overflow-hidden"
                        >
                            {welcomeSlides.map((slide, index) => (
                                <SwiperSlide
                                    key={slide.src}
                                    aria-label={slide.alt}
                                >
                                    <img
                                        src={slide.src}
                                        alt=""
                                        aria-hidden="true"
                                        className="absolute inset-0 size-full object-cover object-center"
                                        loading={index === 0 ? "eager" : "lazy"}
                                        fetchPriority={
                                            index === 0 ? "high" : "auto"
                                        }
                                    />
                                </SwiperSlide>
                            ))}
                        </Swiper>
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#10233c]/35 via-transparent to-[#10233c]/50"
                        />
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 1440 100"
                            preserveAspectRatio="none"
                            className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-16 w-full sm:h-20"
                        >
                            <path
                                fill="#eef1eb"
                                d="M0 58c165 36 261 6 397 15 172 12 226 27 394 7 157-19 286-31 649 3v17H0z"
                            />
                        </svg>

                        <div className="pointer-events-none absolute mt-32 inset-x-[2.5vw] top-[10vh] z-10 h-[clamp(4.5rem,15vw,15rem)] overflow-hidden">
                            <h1 className="landing-wordmark whitespace-nowrap text-center text-[clamp(4.5rem,24vw,25rem)] leading-[0.82] text-[#ffffff]/70 italic">
                                SIARISA
                            </h1>
                        </div>

                        <div className="absolute mt-32 left-1/2 top-[calc(10vh_+_clamp(4.5rem,15vw,15rem)_+_1.25rem)] z-20 flex w-[min(calc(100%-2rem),42rem)] -translate-x-1/2 flex-col items-center text-center">
                            <p className="text-sm font-semibold tracking-wide text-white drop-shadow-[1px_3px_rgba(0,0,0,0.8)] sm:text-base">
                                Belajar, bertumbuh, siap berkarya.
                            </p>
                            <div className="mt-5 flex flex-wrap justify-center gap-3">
                                <Link
                                    href={auth?.user ? dashboard() : register()}
                                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#d2f442] px-5 text-sm font-extrabold text-[#172029] transition-colors hover:bg-[#c8e83d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#102331]"
                                >
                                    {auth?.user
                                        ? "Buka Dashboard"
                                        : "Daftar PPDB"}
                                    <FontAwesomeIcon
                                        icon={faArrowRight}
                                        className="size-3"
                                    />
                                </Link>
                                <a
                                    href="#layanan-pkl"
                                    className="inline-flex min-h-11 items-center rounded-full border border-white/75 bg-[#102331]/25 px-5 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                >
                                    Lihat layanan PKL
                                </a>
                            </div>
                        </div>

                        <div className="absolute bottom-8 right-5 z-10 flex items-center gap-1.5 sm:bottom-10 sm:right-9 sm:gap-2 lg:right-10">
                            <button
                                type="button"
                                aria-label="Slide sebelumnya"
                                onClick={() => heroSwiper.current?.slidePrev()}
                                className="flex size-9 items-center justify-center rounded-full border border-white/60 bg-white/90 text-[#171a20] shadow-md backdrop-blur transition hover:bg-[#d2f442] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a8c42d] sm:size-11"
                            >
                                <FontAwesomeIcon
                                    icon={faArrowLeft}
                                    className="size-3.5"
                                />
                            </button>
                            <button
                                type="button"
                                aria-label="Slide berikutnya"
                                onClick={() => heroSwiper.current?.slideNext()}
                                className="flex size-9 items-center justify-center rounded-full border border-white/60 bg-white/90 text-[#171a20] shadow-md backdrop-blur transition hover:bg-[#d2f442] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a8c42d] sm:size-11"
                            >
                                <FontAwesomeIcon
                                    icon={faArrowRight}
                                    className="size-3.5"
                                />
                            </button>
                        </div>
                    </section>

                    <section
                        aria-label="Ringkasan layanan SIARISA"
                        className="relative z-20 mx-auto -mt-40 -mb-24 w-full max-w-5xl px-5 sm:-mt-44 sm:px-8 lg:-mt-48 lg:-mb-32"
                    >
                        <div className="relative mb-32 overflow-hidden rounded-[2rem] border border-white/90 bg-white/95 px-6 py-7 text-[#171a20] shadow-[0_22px_60px_rgba(16,35,49,0.12)] backdrop-blur-md sm:px-9 sm:py-8 lg:px-12">
                            <div className="relative grid gap-7 md:grid-cols-[1.1fr_1.9fr] md:items-center md:gap-10">
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#71851e]">
                                        Satu portal · SIARISA
                                    </p>
                                    <h2 className="mt-2 max-w-sm text-xl font-extrabold leading-tight tracking-[-0.04em] sm:text-2xl">
                                        Dari pendaftaran sekolah hingga
                                        pengalaman PKL.
                                    </h2>
                                </div>
                                <div className="grid gap-5 sm:grid-cols-2 sm:gap-7">
                                    <div className="flex items-start gap-3">
                                        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-[#fff]">
                                            <FontAwesomeIcon
                                                icon={faGraduationCap}
                                                className="size-5"
                                            />
                                        </span>
                                        <div>
                                            <h3 className="text-sm font-extrabold">
                                                PPDB Online
                                            </h3>
                                            <p className="mt-1 text-xs leading-5 text-[#707780]">
                                                Daftar, lengkapi berkas, dan
                                                pantau seleksi dalam satu
                                                portal.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3 sm:border-l sm:border-[#17212b]/10 sm:pl-7">
                                        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-slate-300 text-slate-900">
                                            <FontAwesomeIcon
                                                icon={faBriefcase}
                                                className="size-5"
                                            />
                                        </span>
                                        <div>
                                            <h3 className="text-sm font-extrabold">
                                                Manajemen PKL
                                            </h3>
                                            <p className="mt-1 text-xs leading-5 text-[#707780]">
                                                Catat presensi dan jurnal,
                                                dapatkan bimbingan, lalu pantau
                                                hasil.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 600 35"
                                preserveAspectRatio="none"
                                className="pointer-events-none absolute inset-x-0 -bottom-px h-5 w-full text-[#d2f442]/45"
                            >
                                <path
                                    fill="currentColor"
                                    d="M0 35h600V25c-75-18-124 6-199-6S284-2 203 12 70 27 0 12z"
                                />
                            </svg>
                        </div>
                    </section>

                    <section
                        id="video-siarisa"
                        aria-labelledby="video-siarisa-title"
                        className="w-full bg-[#f5f7f0] px-4 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
                    >
                        <div className="mx-auto w-full max-w-[1600px]">
                            <div className="mx-auto mb-8 max-w-3xl text-center sm:mb-10">
                                <span className="landing-mono inline-flex items-center gap-2 text-xs tracking-[0.14em] text-[#5d7422]">
                                    VIDEO PENDIDIKAN VOKASI
                                </span>
                                <h2
                                    id="video-siarisa-title"
                                    className="landing-display mt-3 text-3xl leading-[1.02] tracking-[-0.035em] sm:text-5xl lg:text-6xl"
                                >
                                    Belajar hari ini, siap berkarya esok hari.
                                </h2>
                                <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-[#696d72] sm:text-base sm:leading-7">
                                    Video contoh profil pendidikan SMK sambil
                                    menyiapkan video pengenalan khusus SIARISA.
                                </p>
                            </div>

                            <div className="relative aspect-video w-full overflow-hidden rounded-[1.5rem] bg-[#10233c] shadow-[0_24px_70px_rgba(16,35,49,0.16)] sm:rounded-[2rem]">
                                <iframe
                                    className="absolute inset-0 size-full"
                                    src="https://www.youtube-nocookie.com/embed/nKDBL7Vau-s?rel=0"
                                    title="Video profil Direktorat Pembinaan SMK — video contoh SIARISA"
                                    loading="lazy"
                                    referrerPolicy="strict-origin-when-cross-origin"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    allowFullScreen
                                />
                            </div>
                            <p className="mt-3 text-center text-xs text-[#727a81]">
                                Video sementara dari Direktorat Pembinaan SMK;
                                dapat diganti dengan video SIARISA kapan saja.
                            </p>
                        </div>
                    </section>

                    <div className="flex w-full flex-col">
                        <section
                            id="panduan-ppdb"
                            className="relative w-full overflow-hidden border-y border-black/[0.05] bg-white py-16 sm:py-20 lg:py-24"
                        >
                            <GeometricBackground />
                            <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
                                <div className="mb-8 flex flex-col justify-between gap-5 sm:mb-10 sm:flex-row sm:items-end">
                                    <div>
                                        <span className="landing-mono mb-4 inline-flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-[#5d7422]">
                                            <span className="size-2 rounded-full bg-[#a9c82e]" />
                                            PANDUAN PENDAFTARAN
                                        </span>
                                        <h2 className="landing-display max-w-2xl text-4xl leading-[0.98] tracking-[-0.035em] sm:text-6xl">
                                            MULAI PPDB DENGAN MUDAH.
                                        </h2>
                                        <p className="mt-4 max-w-xl text-sm leading-6 text-[#696d72]">
                                            Ikuti empat langkah berikut untuk
                                            mengirim pendaftaran calon siswa.
                                        </p>
                                    </div>
                                    <Link
                                        href={auth?.user ? apply() : register()}
                                        className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#17212b] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#27394a] sm:self-auto"
                                    >
                                        Mulai Pendaftaran{" "}
                                        <FontAwesomeIcon
                                            icon={faArrowRight}
                                            className="size-3 text-[#d2f442]"
                                        />
                                    </Link>
                                </div>
                                <LayoutGrid cards={ppdbGuideCards} />
                            </div>
                        </section>

                        <div className="w-full bg-[#f5f7f0]">
                            <Feature108
                                id="layanan"
                                badge="Layanan Terpadu · 01 — 03"
                                heading="Satu Langkah, Lebih Terarah."
                                description="Proses pendidikan dan administrasi sekolah terhubung dalam satu tempat yang mudah diakses siswa, guru, dan mitra industri."
                                tabs={featureTabs}
                            />
                        </div>

                        <div className="relative w-full overflow-hidden border-y border-black/[0.05] bg-white py-6 sm:py-10">
                            <GeometricBackground />
                            <div className="relative z-10">
                                <FeatureSteps
                                    id="layanan-pkl"
                                    features={pklJourneySteps}
                                    title="Pengalaman PKL, Tercatat dari Hari Pertama."
                                    subtitle="SIARISA menyatukan pengajuan tempat praktik, kegiatan harian, pendampingan, hingga hasil PKL dalam alur yang mudah dipantau."
                                    autoPlayInterval={4000}
                                />
                            </div>
                        </div>
                    </div>

                    <section className="relative overflow-hidden bg-[#f5f7f0]">
                        <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
                            {/* Header Row */}
                            <div className="mb-10 flex flex-col justify-between gap-6 lg:mb-12 lg:flex-row lg:items-end">
                                <div>
                                    <span className="landing-mono mb-4 inline-flex items-center gap-2 rounded-full border border-[#a9c82e]/40 bg-[#d2f442]/20 px-3.5 py-1 text-xs font-bold tracking-[0.14em] text-[#455717]">
                                        <span className="size-1.5 rounded-full bg-[#6d8a1a]" />
                                        SATU PORTAL, BANYAK PERAN
                                    </span>
                                    <h2 className="landing-display max-w-2xl text-4xl leading-[0.98] tracking-[-0.035em] text-[#171a20] sm:text-5xl lg:text-6xl">
                                        SEMUA PIHAK TETAP{" "}
                                        <span className="text-[#697b31]">
                                            TERHUBUNG.
                                        </span>
                                    </h2>
                                </div>
                                <div className="max-w-md space-y-4">
                                    <p className="text-sm leading-7 text-[#696d72] sm:text-base">
                                        Setiap peran mendapatkan ruang kerja
                                        khusus yang saling terintegrasi,
                                        sehingga pemantauan PKL dan PPDB jadi
                                        lebih cepat dan transparan.
                                    </p>
                                    <Link
                                        href={login()}
                                        className="inline-flex items-center gap-2 rounded-full bg-[#171a20] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-black hover:shadow-md"
                                    >
                                        Masuk ke Portal PKL{" "}
                                        <FontAwesomeIcon
                                            icon={faArrowRight}
                                            className="size-3 text-[#d2f442]"
                                        />
                                    </Link>
                                </div>
                            </div>

                            {/* 3 Elevated Role Cards */}
                            <div className="grid gap-5 md:grid-cols-3">
                                {[
                                    {
                                        number: "01",
                                        badge: "Portal Siswa",
                                        title: "Siswa PKL",
                                        description:
                                            "Kelola seluruh aktivitas praktik dari pengajuan tempat hingga cetak sertifikat.",
                                        icon: GraduationCap,
                                        featured: false,
                                        items: [
                                            "Pengajuan tempat & cetak surat pengantar",
                                            "Presensi harian selfie + lokasi GPS",
                                            "Jurnal kegiatan WYSIWYG & laporan akhir",
                                        ],
                                    },
                                    {
                                        number: "02",
                                        badge: "Pembimbing Sekolah",
                                        title: "Guru Pembimbing",
                                        description:
                                            "Pantau progres siswa bimbingan di industri tanpa perlu rekap manual berulang.",
                                        icon: Users,
                                        featured: true,
                                        items: [
                                            "Validasi jurnal & tinjau presensi siswa",
                                            "Catat kunjungan monitoring lapangan",
                                            "Input nilai pembimbing & cetak logbook",
                                        ],
                                    },
                                    {
                                        number: "03",
                                        badge: "Mitra DUDI",
                                        title: "Pembimbing Industri",
                                        description:
                                            "Kolaborasi langsung bersama sekolah dalam membimbing dan menilai peserta PKL.",
                                        icon: Building2,
                                        featured: false,
                                        items: [
                                            "Daftar siswa PKL aktif di perusahaan",
                                            "Validasi aktivitas harian & kehadiran",
                                            "Pengisian nilai kinerja industri",
                                        ],
                                    },
                                ].map((role) => {
                                    const Icon = role.icon;
                                    const isFeatured = role.featured;
                                    return (
                                        <article
                                            key={role.title}
                                            className={`group relative flex flex-col overflow-hidden rounded-3xl p-7 transition-all duration-300 hover:-translate-y-1.5 ${
                                                isFeatured
                                                    ? "bg-[#14201a] text-white shadow-xl shadow-black/15 ring-1 ring-[#d2f442]/30"
                                                    : "border border-black/[0.07] bg-white text-[#171a20] shadow-sm hover:border-[#a9c82e]/60 hover:shadow-xl hover:shadow-black/[0.06]"
                                            }`}
                                        >
                                            {isFeatured && (
                                                <div
                                                    aria-hidden="true"
                                                    className="pointer-events-none absolute -top-20 -right-20 size-56 rounded-full bg-[#d2f442]/15 blur-3xl"
                                                />
                                            )}

                                            <div className="relative z-10 flex items-center justify-between">
                                                <span
                                                    className={`flex size-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 ${
                                                        isFeatured
                                                            ? "bg-[#d2f442] text-[#171a20]"
                                                            : "bg-[#f0f4e6] text-[#455717]"
                                                    }`}
                                                >
                                                    <Icon className="size-6" />
                                                </span>
                                                <span
                                                    className={`landing-mono rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.12em] uppercase ${
                                                        isFeatured
                                                            ? "bg-white/10 text-[#d2f442]"
                                                            : "bg-[#f5f7f0] text-[#5d7422]"
                                                    }`}
                                                >
                                                    {role.number} · {role.badge}
                                                </span>
                                            </div>

                                            <h3
                                                className={`relative z-10 mt-6 text-2xl font-extrabold tracking-[-0.02em] ${
                                                    isFeatured
                                                        ? "text-white"
                                                        : "text-[#171a20]"
                                                }`}
                                            >
                                                {role.title}
                                            </h3>
                                            <p
                                                className={`relative z-10 mt-2 text-sm leading-6 ${
                                                    isFeatured
                                                        ? "text-emerald-50/75"
                                                        : "text-[#696d72]"
                                                }`}
                                            >
                                                {role.description}
                                            </p>

                                            <ul className="relative z-10 mt-6 space-y-2.5 border-t border-current/10 pt-5 text-sm">
                                                {role.items.map((item) => (
                                                    <li
                                                        key={item}
                                                        className={`flex items-start gap-2.5 ${
                                                            isFeatured
                                                                ? "text-emerald-50/90"
                                                                : "text-[#3f444a]"
                                                        }`}
                                                    >
                                                        <CheckCircle2
                                                            className={`mt-0.5 size-4 shrink-0 ${
                                                                isFeatured
                                                                    ? "text-[#d2f442]"
                                                                    : "text-[#6d8a1a]"
                                                            }`}
                                                        />
                                                        <span>{item}</span>
                                                    </li>
                                                ))}
                                            </ul>

                                            <div className="relative z-10 mt-auto pt-6">
                                                <Link
                                                    href={login()}
                                                    className={`inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] transition ${
                                                        isFeatured
                                                            ? "text-[#d2f442] hover:text-white"
                                                            : "text-[#171a20] hover:text-[#5d7422]"
                                                    }`}
                                                >
                                                    <span>Masuk Portal</span>
                                                    <FontAwesomeIcon
                                                        icon={faArrowRight}
                                                        className="size-3 transition-transform group-hover:translate-x-1"
                                                    />
                                                </Link>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>

                            {/* Compact Integration Highlights Strip */}
                            <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                                {[
                                    {
                                        icon: Database,
                                        label: "1 Basis Data Terpadu",
                                        desc: "PPDB langsung ke data siswa",
                                    },
                                    {
                                        icon: ShieldCheck,
                                        label: "Akses Berbasis Role",
                                        desc: "Data aman per pengguna",
                                    },
                                    {
                                        icon: FileSpreadsheet,
                                        label: "Ekspor PDF & Excel",
                                        desc: "Surat, logbook, & rekap",
                                    },
                                    {
                                        icon: BellRing,
                                        label: "Notifikasi Real-Time",
                                        desc: "Info pengajuan & validasi",
                                    },
                                ].map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <div
                                            key={item.label}
                                            className="flex items-center gap-3 rounded-2xl border border-black/[0.06] bg-white px-4 py-3.5 shadow-xs"
                                        >
                                            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#eff6d6] text-[#455717]">
                                                <Icon className="size-4" />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-extrabold text-[#171a20]">
                                                    {item.label}
                                                </p>
                                                <p className="truncate text-[11px] text-[#74777c]">
                                                    {item.desc}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>
                </main>
                <DoodleCrewFooter
                    wordmark="SIARISA"
                    brand="SIARISA · AR-RISALAH"
                    blurb={`Portal terpadu ${schoolName} untuk pendaftaran peserta didik baru dan pengelolaan praktik kerja lapangan.`}
                    tagline="Belajar, bertumbuh, dan siap berkarya bersama SIARISA."
                    columns={[
                        {
                            title: "Portal",
                            links: [
                                {
                                    label: "Pendaftaran PPDB",
                                    href: "/ppdb/login",
                                },
                                { label: "Login sekolah & PKL", href: login() },
                            ],
                        },
                        {
                            title: "Jelajahi",
                            links: [
                                {
                                    label: "Panduan PPDB",
                                    href: "#panduan-ppdb",
                                },
                                { label: "Layanan SIARISA", href: "#layanan" },
                                {
                                    label: "Alur layanan PKL",
                                    href: "#layanan-pkl",
                                },
                            ],
                        },
                        {
                            title: "SIARISA",
                            links: [
                                { label: "Kembali ke atas", href: "#home" },
                                {
                                    label: "Tentang layanan",
                                    href: "#layanan-pkl",
                                },
                            ],
                        },
                    ]}
                    actions={[
                        {
                            label: "Portal PPDB",
                            href: "/ppdb/login",
                            icon: "star",
                            variant: "outline",
                        },
                        {
                            label: "Masuk Portal PKL",
                            href: login(),
                            icon: "bolt",
                            variant: "solid",
                        },
                    ]}
                    copyright={`© ${new Date().getFullYear()} ${schoolName} · SIARISA`}
                    legal={[]}
                    socials={[]}
                    crew={footerCrew}
                    preset="paper"
                    palette={{
                        background: "#d2f442",
                        ink: "#171a20",
                        accent: "#a9c82e",
                    }}
                    fontFamily="Poppins, ui-sans-serif, sans-serif"
                    serifFamily="Poppins, ui-sans-serif, sans-serif"
                    height="700px"
                />
            </div>
        </>
    );
}
