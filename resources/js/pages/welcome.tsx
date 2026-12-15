import { Head, Link, usePage } from "@inertiajs/react";
import { useEffect, useRef, useState } from "react";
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
import {
    SchoolToWorkIllustration,
    StepAccountIllustration,
    StepBiodataIllustration,
    StepDocumentsIllustration,
    StepTrackIllustration,
} from "@/components/landing/ppdb-illustrations";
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
        src: "/images/welcome-school.jpg",
        alt: "Ilustrasi kampus sekolah dengan lingkungan belajar modern",
        headline: "Masa depanmu",
        highlight: "dimulai di sini.",
        description:
            "Temukan lingkungan belajar yang mendukungmu untuk bertumbuh, memilih keahlian, dan menyiapkan langkah berikutnya.",
    },
    {
        src: "/images/welcome-students.jpg",
        alt: "Ilustrasi siswa SMK belajar dan mengembangkan keterampilan",
        headline: "Kembangkan potensi.",
        highlight: "Raih prestasi.",
        description:
            "Mulai perjalanan sebagai siswa baru dan bangun keterampilan bersama keluarga besar {school}.",
    },
    {
        src: "/images/welcome-journey.jpg",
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
        illustration: <StepAccountIllustration />,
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
        illustration: <StepBiodataIllustration />,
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
        className: "md:col-span-1",
        illustration: <StepDocumentsIllustration />,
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
        illustration: <StepTrackIllustration />,
        content: (
            <p>
                Simpan biodata, kirim formulir untuk verifikasi, lalu pantau
                status pendaftaran melalui akun calon siswa.
            </p>
        ),
    },
];

const features = [
    {
        number: "01",
        icon: faGraduationCap,
        title: "PPDB Online Terintegrasi",
        description:
            "Pendaftaran calon siswa baru, unggah berkas persyaratan, pengumuman hasil seleksi, dan konversi otomatis menjadi data siswa aktif.",
        tone: "bg-[#e8f276]",
    },
    {
        number: "02",
        icon: faBriefcase,
        title: "Monitoring & Jurnal PKL",
        description:
            "Pengajuan penempatan industri mitra, presensi harian siswa, logbook kegiatan, serta validasi langsung oleh Guru dan Pembimbing DUDI.",
        tone: "bg-[#d6e9f6]",
    },
    {
        number: "03",
        icon: faAward,
        title: "Asesmen & Sertifikat",
        description:
            "Penilaian gabungan pembimbing industri dan guru, lengkap dengan sertifikat PKL serta transkrip nilai resmi.",
        tone: "bg-[#f5dfcc]",
    },
];

export default function Welcome() {
    const [hasScrolled, setHasScrolled] = useState(false);
    const [activeSlide, setActiveSlide] = useState(0);
    const heroSwiper = useRef<SwiperInstance | null>(null);
    const { auth, school } = usePage().props as {
        auth?: { user?: { name: string } | null };
        school?: { name?: string; system_name?: string };
    };

    const schoolName = school?.name || "SMK Islam Terpadu Ar-Risalah Cariu";

    useEffect(() => {
        const updateScrollState = () => setHasScrolled(window.scrollY > 24);
        updateScrollState();
        window.addEventListener("scroll", updateScrollState, { passive: true });
        return () => window.removeEventListener("scroll", updateScrollState);
    }, []);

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
            <Head title={`SIARISA â€” ${schoolName}`} />
            <div className="landing-page min-h-screen bg-[#f5f5f1] text-[#171a20]">
                <header
                    className={`fixed inset-x-0 top-0 z-30 border-b transition-all duration-300 ${hasScrolled ? "border-black/5 bg-[#f5f5f1]/85 text-[#171a20] shadow-sm backdrop-blur-xl" : "border-transparent bg-transparent text-white"}`}
                >
                    <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
                        <a
                            href="#home"
                            className="flex min-w-0 items-center gap-3"
                        >
                            <span
                                className={`flex size-10 shrink-0 items-center justify-center rounded-2xl p-1 ${hasScrolled ? "bg-white shadow-xs ring-1 ring-black/10" : "bg-white/95 shadow-sm"}`}
                            >
                                <img
                                    src="/images/logo-ar-risalah.png"
                                    alt="Logo SMK IT Ar-Risalah Cariu"
                                    className="size-8 object-contain"
                                />
                            </span>
                            <span className="min-w-0">
                                <span className="block text-sm font-black tracking-[0.16em]">
                                    SIARISA
                                </span>
                                <span
                                    className={`block max-w-[220px] truncate text-[11px] sm:max-w-none ${hasScrolled ? "text-[#74777c]" : "text-white/70"}`}
                                >
                                    {schoolName}
                                </span>
                            </span>
                        </a>

                        <nav className="flex items-center gap-2">
                            <a
                                href="#panduan-ppdb"
                                className={`hidden px-4 py-2 text-sm font-semibold transition md:inline-flex ${hasScrolled ? "text-[#55595f] hover:text-black" : "text-white/85 hover:text-white"}`}
                            >
                                Panduan PPDB
                            </a>
                            <a
                                href="#layanan"
                                className={`hidden px-4 py-2 text-sm font-semibold transition sm:inline-flex ${hasScrolled ? "text-[#55595f] hover:text-black" : "text-white/85 hover:text-white"}`}
                            >
                                Layanan
                            </a>
                            {auth?.user ? (
                                <Link
                                    href={dashboard()}
                                    className="inline-flex items-center gap-2 rounded-full bg-[#171a20] px-5 py-3 text-sm font-bold text-white transition hover:bg-black"
                                >
                                    Dashboard{" "}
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
                                                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 sm:px-5 sm:py-3 text-sm font-bold transition outline-none focus:outline-none focus-visible:outline-none cursor-pointer ${hasScrolled ? "text-[#55595f] hover:bg-black/5 hover:text-[#171a20] data-[state=open]:bg-black/5 data-[state=open]:text-[#171a20]" : "text-white/90 hover:bg-white/15 hover:text-white data-[state=open]:bg-white/15 data-[state=open]:text-white"}`}
                                            >
                                                <FontAwesomeIcon
                                                    icon={faRightToBracket}
                                                    className="size-3.5"
                                                />
                                                <span>Masuk</span>
                                                <FontAwesomeIcon
                                                    icon={faChevronDown}
                                                    className="size-3 opacity-75"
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
                                                            Portal PPDB (Calon
                                                            Siswa)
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
                                        className="inline-flex items-center gap-2 rounded-full bg-[#d2f442] px-5 py-3 text-sm font-extrabold text-[#171a20] transition hover:bg-[#c6e533]"
                                    >
                                        <FontAwesomeIcon
                                            icon={faUserPlus}
                                            className="size-3.5"
                                        />{" "}
                                        Daftar PPDB
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                <main
                    id="home"
                    className="flex flex-col gap-20 pb-16 pt-0 lg:gap-28"
                >
                    <section
                        id="welcome-hero"
                        className="relative isolate min-h-[720px] w-full overflow-hidden bg-[#10233c] text-white sm:min-h-[780px] lg:h-screen lg:min-h-[760px]"
                    >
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
                            onSlideChange={(swiper) =>
                                setActiveSlide(swiper.realIndex)
                            }
                            className="welcome-hero-swiper absolute inset-0 z-0"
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
                                        className="absolute inset-0 size-full object-cover"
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
                            className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#10233c]/90 via-[#10233c]/58 to-[#10233c]/10"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#10233c]/55 via-transparent to-[#10233c]/10"
                        />

                        <div className="relative z-10 mx-auto grid min-h-[720px] max-w-7xl content-center items-center gap-10 px-6 pb-24 pt-28 sm:min-h-[780px] sm:px-10 lg:h-full lg:min-h-[760px] lg:grid-cols-1 lg:px-16 lg:pb-20 lg:pt-28">
                            <div className="max-w-3xl">
                                <p className="mb-5 inline-flex items-center gap-2 rounded-full italic px-4 py-2 text-[10px] uppercase tracking-[0.18em] text-white backdrop-blur-md sm:text-xs">
                                    PPDB &amp; PKL · {schoolName}
                                </p>
                                <h1 className="max-w-[13ch] font-sans text-[clamp(3.25rem,7vw,6.5rem)] font-extrabold leading-[0.98] tracking-[-0.06em] text-white drop-shadow-[0_3px_24px_rgba(0,0,0,0.2)]">
                                    {welcomeSlides[activeSlide]?.headline ??
                                        welcomeSlides[0].headline}
                                    <br />
                                    <span className="text-[#d2f442]">
                                        {welcomeSlides[activeSlide]
                                            ?.highlight ??
                                            welcomeSlides[0].highlight}
                                    </span>
                                </h1>
                                <p className="mt-5 max-w-xl text-sm leading-7 text-white/90 sm:text-base sm:leading-8">
                                    {(
                                        welcomeSlides[activeSlide]
                                            ?.description ??
                                        welcomeSlides[0].description
                                    ).replace("{school}", schoolName)}
                                </p>
                                <div className="mt-7 flex flex-wrap gap-3">
                                    {auth?.user ? (
                                        <Link
                                            href={dashboard()}
                                            className="inline-flex min-h-12 items-center gap-3 rounded-full bg-[#d2f442] px-6 py-3 text-sm font-extrabold text-[#171a20] shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:bg-[#c6e533]"
                                        >
                                            Masuk ke Dashboard{" "}
                                            <FontAwesomeIcon
                                                icon={faArrowRight}
                                                className="size-3.5"
                                            />
                                        </Link>
                                    ) : (
                                        <>
                                            <Link
                                                href={register()}
                                                className="inline-flex min-h-12 items-center gap-3 rounded-full bg-[#d2f442] px-6 py-3 text-sm font-extrabold text-[#171a20] shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:bg-[#c6e533]"
                                            >
                                                <FontAwesomeIcon
                                                    icon={faClipboardList}
                                                    className="size-4"
                                                />{" "}
                                                Daftar PPDB
                                            </Link>
                                            <a
                                                href="#layanan-pkl"
                                                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/35 bg-[#10233c]/35 px-5 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/15"
                                            >
                                                Kenali layanan{" "}
                                                <FontAwesomeIcon
                                                    icon={faArrowRight}
                                                    className="size-3"
                                                />
                                            </a>
                                        </>
                                    )}
                                </div>
                            </div>

                            <div className="absolute bottom-16 left-6 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/70 sm:left-10 lg:bottom-12 lg:left-16">
                                <span>
                                    {String(activeSlide + 1).padStart(2, "0")}
                                </span>
                                <span className="text-white/35">/</span>
                                <span>03</span>
                                <span className="ml-2 hidden sm:inline">
                                    Belajar · Bertumbuh · Berkarya
                                </span>
                            </div>
                            <div className="absolute bottom-14 right-6 flex items-center gap-2 sm:right-10 lg:bottom-10 lg:right-16">
                                <button
                                    type="button"
                                    aria-label="Slide sebelumnya"
                                    onClick={() =>
                                        heroSwiper.current?.slidePrev()
                                    }
                                    className="flex size-10 items-center justify-center rounded-full border border-white/30 bg-[#10233c]/35 text-white backdrop-blur transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d2f442]"
                                >
                                    <FontAwesomeIcon
                                        icon={faArrowLeft}
                                        className="size-3.5"
                                    />
                                </button>
                                <button
                                    type="button"
                                    aria-label="Slide berikutnya"
                                    onClick={() =>
                                        heroSwiper.current?.slideNext()
                                    }
                                    className="flex size-10 items-center justify-center rounded-full border border-white/30 bg-[#10233c]/35 text-white backdrop-blur transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d2f442]"
                                >
                                    <FontAwesomeIcon
                                        icon={faArrowRight}
                                        className="size-3.5"
                                    />
                                </button>
                            </div>
                        </div>
                    </section>

                    <section
                        aria-label="Ringkasan layanan SIARISA"
                        className="relative z-20 mx-auto -mt-24 -mb-24 w-full max-w-5xl px-5 sm:px-8 lg:-mt-32 lg:-mb-32"
                    >
                        <div className="relative overflow-hidden rounded-[2rem] border border-white bg-white px-6 py-7 text-[#171a20] shadow-[0_28px_80px_rgba(4,20,35,0.24)] sm:px-9 sm:py-8 lg:px-12">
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
                                        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#d2f442]/40 text-[#40520c]">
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
                                        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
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

                    <section className="mx-auto grid w-full max-w-7xl items-center gap-8 px-5 pt-20 sm:px-8 lg:grid-cols-2 lg:gap-16">
                        <div className="order-2 overflow-hidden rounded-[2rem] shadow-lg lg:order-1">
                            <SchoolToWorkIllustration />
                        </div>
                        <div className="order-1 lg:order-2">
                            <span className="landing-mono mb-4 inline-flex items-center gap-2 text-xs tracking-[0.14em] text-[#5d7422]">
                                BELAJAR & BERKARYA
                            </span>
                            <h2 className="landing-display max-w-xl text-4xl leading-[0.98] tracking-[-0.035em] sm:text-6xl">
                                DARI SEKOLAH, MENUJU DUNIA KERJA.
                            </h2>
                            <p className="mt-5 max-w-lg text-sm leading-7 text-[#696d72] sm:text-base">
                                SIARISA menghubungkan layanan PPDB dan kegiatan
                                PKL dalam satu portal untuk siswa, guru, dan
                                mitra industri.
                            </p>
                            <a
                                href="#layanan"
                                className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#31461b] transition hover:text-black"
                            >
                                Jelajahi layanan{" "}
                                <FontAwesomeIcon
                                    icon={faArrowRight}
                                    className="size-3"
                                />
                            </a>
                        </div>
                    </section>

                    <section
                        id="panduan-ppdb"
                        className="mx-auto w-full max-w-7xl px-5 sm:px-8"
                    >
                        <div className="mb-8 flex flex-col justify-between gap-5 sm:mb-10 sm:flex-row sm:items-end">
                            <div>
                                <span className="landing-mono mb-4 inline-flex items-center gap-2 text-xs tracking-[0.14em] text-[#5d7422]">
                                    PANDUAN PENDAFTARAN
                                </span>
                                <h2 className="landing-display max-w-2xl text-4xl leading-[0.98] tracking-[-0.035em] sm:text-6xl">
                                    MULAI PPDB DENGAN MUDAH.
                                </h2>
                                <p className="mt-4 max-w-xl text-sm leading-6 text-[#696d72]">
                                    Ikuti empat langkah berikut untuk mengirim
                                    pendaftaran calon siswa.
                                </p>
                            </div>
                            <Link
                                href={auth?.user ? apply() : register()}
                                className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#d2f442] px-5 py-3 text-sm font-extrabold text-[#171a20] transition hover:bg-[#c6e533] sm:self-auto"
                            >
                                Mulai Pendaftaran{" "}
                                <FontAwesomeIcon
                                    icon={faArrowRight}
                                    className="size-3"
                                />
                            </Link>
                        </div>
                        <LayoutGrid cards={ppdbGuideCards} />
                    </section>

                    <section
                        id="layanan"
                        className="mx-auto grid w-full max-w-7xl gap-10 px-5 lg:grid-cols-[0.85fr_1.15fr] lg:items-end sm:px-8"
                    >
                        <div>
                            <span className="landing-mono mb-4 inline-flex items-center gap-2 text-xs tracking-[0.14em] text-[#5d7422]">
                                <span className="size-2 rounded-full bg-[#a9c82e]" />{" "}
                                LAYANAN TERPADU Â· 01â€”03
                            </span>
                            <h2 className="landing-display max-w-xl text-5xl leading-[0.95] tracking-[-0.04em] sm:text-7xl">
                                SATU LANGKAH,{" "}
                                <span className="text-[#9a9ea4]">
                                    LEBIH TERARAH.
                                </span>
                            </h2>
                        </div>
                        <p className="max-w-xl pb-1 text-sm leading-7 text-[#696d72] sm:text-base">
                            Proses pendidikan dan administrasi sekolah terhubung
                            dalam satu tempat yang mudah diakses siswa, guru,
                            dan mitra industri.
                        </p>
                    </section>

                    <section className="mx-auto grid w-full max-w-7xl gap-4 px-5 md:grid-cols-3 sm:px-8">
                        {features.map((feature) => (
                            <article
                                key={feature.number}
                                className="group flex min-h-[290px] flex-col rounded-[1.75rem] border border-black/[0.06] bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/[0.06] sm:p-8"
                            >
                                <div className="flex items-start justify-between">
                                    <span
                                        className={`flex size-12 items-center justify-center rounded-2xl ${feature.tone} text-[#171a20]`}
                                    >
                                        <FontAwesomeIcon
                                            icon={feature.icon}
                                            className="size-5"
                                        />
                                    </span>
                                    <span className="landing-mono text-sm text-[#a0a3a7]">
                                        {feature.number} / 03
                                    </span>
                                </div>
                                <h3 className="landing-display mt-10 text-3xl leading-tight tracking-[-0.025em]">
                                    {feature.title}
                                </h3>
                                <p className="mt-3 text-sm leading-6 text-[#74777c]">
                                    {feature.description}
                                </p>
                                <span className="mt-auto pt-6 text-xs font-bold uppercase tracking-[0.12em] text-[#697b31]">
                                    Terhubung dalam SIARISA{" "}
                                    <FontAwesomeIcon
                                        icon={faArrowRight}
                                        className="ml-1 size-3 transition-transform group-hover:translate-x-1"
                                    />
                                </span>
                            </article>
                        ))}
                    </section>

                    <section
                        id="layanan-pkl"
                        className="mx-auto w-full max-w-7xl scroll-mt-24 px-5 sm:px-8"
                    >
                        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
                            <div>
                                <span className="landing-mono mb-4 inline-flex items-center gap-2 text-xs tracking-[0.14em] text-[#5d7422]">
                                    PRAKTIK KERJA LAPANGAN
                                </span>
                                <h2 className="landing-display max-w-2xl text-4xl leading-[0.98] tracking-[-0.035em] sm:text-6xl">
                                    PENGALAMAN PKL, TERCATAT DARI HARI PERTAMA.
                                </h2>
                            </div>
                            <p className="max-w-xl pb-1 text-sm leading-7 text-[#696d72] sm:text-base">
                                SIARISA menyatukan pengajuan tempat praktik,
                                kegiatan harian, pendampingan, hingga hasil PKL
                                dalam alur yang bisa dipantau oleh siswa dan
                                sekolah.
                            </p>
                        </div>

                        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {[
                                {
                                    number: "01",
                                    title: "Ajukan tempat PKL",
                                    description:
                                        "Siswa mengirim permohonan penempatan dan memantau proses verifikasi dari sekolah.",
                                },
                                {
                                    number: "02",
                                    title: "Catat kegiatan harian",
                                    description:
                                        "Presensi dan jurnal kegiatan tersimpan dalam satu portal selama masa praktik.",
                                },
                                {
                                    number: "03",
                                    title: "Dapatkan bimbingan",
                                    description:
                                        "Guru dan pembimbing industri dapat meninjau jurnal serta memantau perkembangan siswa.",
                                },
                                {
                                    number: "04",
                                    title: "Lihat hasil PKL",
                                    description:
                                        "Penilaian dirangkum sebagai nilai akhir dan sertifikat setelah proses asesmen selesai.",
                                },
                            ].map((step) => (
                                <article
                                    key={step.number}
                                    className="flex min-h-[230px] flex-col rounded-[1.5rem] border border-black/[0.07] bg-white p-6 sm:p-7"
                                >
                                    <span className="landing-mono text-xs font-semibold tracking-[0.14em] text-[#819b24]">
                                        LANGKAH {step.number}
                                    </span>
                                    <h3 className="mt-8 text-lg font-bold tracking-[-0.02em] text-[#171a20]">
                                        {step.title}
                                    </h3>
                                    <p className="mt-3 text-sm leading-6 text-[#74777c]">
                                        {step.description}
                                    </p>
                                </article>
                            ))}
                        </div>
                    </section>

                    <section className="relative overflow-hidden bg-[#e9eee2]">
                        <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[0.75fr_1.25fr] lg:items-center">
                            <div>
                                <span className="landing-mono mb-4 inline-flex items-center gap-2 text-xs tracking-[0.14em] text-[#5d7422]">
                                    SATU PORTAL, BANYAK PERAN
                                </span>
                                <h2 className="landing-display max-w-lg text-4xl leading-[0.98] tracking-[-0.035em] sm:text-6xl">
                                    SEMUA PIHAK TETAP TERHUBUNG.
                                </h2>
                                <p className="mt-5 max-w-md text-sm leading-7 text-[#696d72] sm:text-base">
                                    Informasi dan catatan PKL dapat diakses
                                    sesuai peran masing-masing, sehingga
                                    perkembangan praktik lebih mudah diikx`uti.
                                </p>
                                <Link
                                    href={login()}
                                    className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#171a20] px-5 py-3 text-sm font-bold text-white transition hover:bg-black"
                                >
                                    Masuk ke Portal PKL{" "}
                                    <FontAwesomeIcon
                                        icon={faArrowRight}
                                        className="size-3 text-[#d2f442]"
                                    />
                                </Link>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-3">
                                {[
                                    {
                                        title: "Siswa",
                                        description:
                                            "Kelola pengajuan, presensi, jurnal harian, dan pantau nilai serta sertifikat PKL.",
                                    },
                                    {
                                        title: "Guru",
                                        description:
                                            "Pantau siswa bimbingan, tinjau jurnal, dan berikan penilaian dari sekolah.",
                                    },
                                    {
                                        title: "Mitra industri",
                                        description:
                                            "Lihat siswa yang ditempatkan, validasi kegiatan, dan isi penilaian pembimbing.",
                                    },
                                ].map((audience, index) => (
                                    <article
                                        key={audience.title}
                                        className="rounded-[1.5rem] bg-white/80 p-6 sm:min-h-[235px] sm:p-7"
                                    >
                                        <span className="landing-mono text-xs font-semibold text-[#819b24]">
                                            0{index + 1} / PERAN
                                        </span>
                                        <h3 className="mt-7 text-xl font-bold tracking-[-0.02em] text-[#171a20]">
                                            {audience.title}
                                        </h3>
                                        <p className="mt-3 text-sm leading-6 text-[#74777c]">
                                            {audience.description}
                                        </p>
                                    </article>
                                ))}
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
                        background: "#f5f5f1",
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
