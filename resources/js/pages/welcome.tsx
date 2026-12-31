import { Head, Link, usePage } from "@inertiajs/react";
import { AnimatePresence, motion } from "framer-motion";
import {
    Award,
    BellRing,
    BriefcaseBusiness,
    Building2,
    CheckCircle2,
    Database,
    FileSpreadsheet,
    GraduationCap,
    MapPin,
    ShieldCheck,
    Users,
} from "lucide-react";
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
    faBars,
    faBriefcase,
    faChevronDown,
    faClipboardList,
    faGraduationCap,
    faRightToBracket,
    faSchool,
    faUserPlus,
    faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { TextReveal } from "@/components/animations/TextReveal";
import CursorGrid from "@/components/landing/cursor-grid";
import PartnerFlexCarousel from "@/components/landing/partner-flex-carousel";
import { useGsapWelcome } from "@/hooks/useGsapWelcome";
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

const welcomeNavLinks = [
    { id: "panduan-ppdb", label: "PPDB" },
    { id: "layanan", label: "Layanan" },
    { id: "layanan-pkl", label: "Alur PKL" },
    { id: "mitra-pkl", label: "Mitra" },
    { id: "faq", label: "FAQ" },
    { id: "kontak", label: "Kontak" },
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
    const pageRef = useRef<HTMLDivElement>(null);
    const heroSwiper = useRef<SwiperInstance | null>(null);
    const [activeNav, setActiveNav] = useState<string>("panduan-ppdb");
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
    const { auth, school, ppdbWave, pklPartners, majors, publicContact } =
        usePage().props as {
            auth?: { user?: { name: string } | null };
            school?: { name?: string; system_name?: string };
            ppdbWave?: {
                id: number;
                name: string;
                open_at: string;
                close_at: string;
                status: "open" | "upcoming" | "closed";
            } | null;
            pklPartners?: {
                id: number;
                name: string;
                city: string | null;
                address: string | null;
            }[];
            majors?: { id: number; name: string; code: string }[];
            publicContact?: {
                address?: string | null;
                phone?: string | null;
                email?: string | null;
            };
        };

    const schoolName = school?.name || "SMK Islam Terpadu Ar-Risalah Cariu";
    const isPpdbOpen = ppdbWave?.status === "open";
    const primaryCtaHref = auth?.user
        ? dashboard()
        : isPpdbOpen
          ? register()
          : "#panduan-ppdb";
    const primaryCtaLabel = auth?.user
        ? "Buka Dashboard"
        : isPpdbOpen
          ? "Daftar PPDB"
          : "Lihat Panduan PPDB";
    const mapQuery = encodeURIComponent(
        `${schoolName} ${publicContact?.address ?? ""}`.trim(),
    );
    const publicMapUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
    const publicMapEmbedUrl = `https://maps.google.com/maps?q=${mapQuery}&z=15&output=embed`;
    const ppdbStatusText = !ppdbWave
        ? "Belum ada gelombang PPDB yang diumumkan. Pantau kembali informasi dari sekolah."
        : ppdbWave.status === "open"
          ? `${ppdbWave.name} sedang dibuka sampai ${ppdbWave.close_at}.`
          : ppdbWave.status === "upcoming"
            ? `${ppdbWave.name} dijadwalkan mulai ${ppdbWave.open_at}.`
            : `${ppdbWave.name} telah ditutup. Informasi gelombang berikutnya mengikuti pengumuman sekolah.`;

    const faqItems = [
        {
            category: "PPDB",
            question: "Apa saja berkas yang perlu disiapkan untuk PPDB?",
            answer: "Siapkan Kartu Keluarga, akta kelahiran, ijazah atau SKL, dan pas foto. Berkas diunggah dalam format PDF, JPG, atau PNG dengan ukuran maksimal 2 MB per berkas.",
        },
        {
            category: "PPDB",
            question: "Apakah pendaftaran PPDB sedang dibuka?",
            answer: ppdbStatusText,
        },
        {
            category: "PKL",
            question: "Apakah siswa boleh mengajukan tempat PKL sendiri?",
            answer: "Boleh. Siswa dapat mengajukan mitra yang diinginkan. Jika tidak mengajukan tempat, sekolah akan membantu proses penempatan sesuai ketersediaan mitra.",
        },
        {
            category: "PKL",
            question: "Bagaimana jadwal periode dan gelombang PKL?",
            answer: "Dalam satu tahun ajaran terdapat satu periode PKL yang dapat dibagi menjadi beberapa gelombang. Setiap gelombang berlangsung minimal dua bulan; jadwal dan kuota ditetapkan sekolah bersama mitra.",
        },
        {
            category: "PKL",
            question: "Siapa yang menyetujui penempatan PKL?",
            answer: "Pengajuan ditinjau oleh pihak sekolah dan diteruskan melalui tahapan persetujuan internal sampai keputusan akhir dari pejabat sekolah yang berwenang.",
        },
        {
            category: "PKL",
            question: "Apa yang dapat dipantau siswa selama PKL?",
            answer: "Siswa dapat mengisi presensi dan jurnal kegiatan, mengikuti proses bimbingan, serta melihat perkembangan penilaian dan hasil PKL melalui portal sesuai akses akun.",
        },
    ];

    useGsapWelcome(pageRef, setActiveNav);

    useEffect(() => {
        const onScroll = () => {
            setIsScrolled(window.scrollY > 40);
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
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
            <Head title={`SIARISA · ${schoolName}`} />
            <div
                ref={pageRef}
                className="landing-page min-h-screen overflow-x-clip bg-[#f5f7f0] text-[#171a20]"
            >
                {/* Fixed Morphing Navbar — smooth GPU-friendly float & shrink on scroll across desktop & mobile */}
                <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:px-6 sm:pt-4">
                    <header
                        data-hero-nav
                        className={`pointer-events-auto relative flex w-full items-center justify-between gap-2 rounded-full border will-change-[max-width,padding,background-color,box-shadow,transform] transition-[max-width,height,padding,background-color,border-color,box-shadow,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            isScrolled
                                ? "h-12 max-w-[920px] translate-y-0 border-white/15 bg-[#101715]/88 px-3 shadow-[0_16px_42px_rgba(0,0,0,0.28)] sm:h-[54px] sm:px-4"
                                : "h-14 max-w-[1600px] translate-y-0.5 border-transparent bg-transparent px-1 shadow-none backdrop-blur-none sm:h-[64px] sm:px-3"
                        }`}
                    >
                        <a
                            href="#home"
                            className="flex min-w-0 items-center gap-2 sm:gap-2.5"
                        >
                            <img
                                src="/images/logo-ar-risalah.png"
                                alt="Logo SMK IT Ar-Risalah Cariu"
                                className={`shrink-0 object-contain transition-[width,height,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                    isScrolled
                                        ? "size-7 scale-95 sm:size-8"
                                        : "size-8 scale-100 sm:size-9"
                                }`}
                            />
                            <span className="min-w-0">
                                <span
                                    className={`block font-extrabold uppercase tracking-[0.14em] transition-[color,font-size,text-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                        isScrolled
                                            ? "text-xs text-[#d2f442] sm:text-sm"
                                            : "text-sm text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)] sm:text-[15px]"
                                    }`}
                                >
                                    SIARISA
                                </span>
                                <span
                                    className={`hidden max-w-[190px] truncate text-[10px] text-white/85 drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)] transition-[opacity,max-height,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:block ${
                                        isScrolled
                                            ? "max-h-0 -translate-y-1 opacity-0"
                                            : "max-h-4 translate-y-0 opacity-100"
                                    }`}
                                >
                                    {schoolName}
                                </span>
                            </span>
                        </a>

                        {/* Desktop center nav links */}
                        <nav
                            aria-label="Navigasi utama"
                            className={`hidden items-center gap-0.5 rounded-full p-1 text-white transition-all duration-500 lg:flex ${
                                isScrolled
                                    ? "bg-transparent"
                                    : "border border-white/15 bg-[#101318]/85 shadow-xl shadow-black/20 backdrop-blur-xl"
                            }`}
                        >
                            {welcomeNavLinks.map((item) => {
                                const isActive = activeNav === item.id;
                                return (
                                    <a
                                        key={item.id}
                                        href={`#${item.id}`}
                                        onClick={() => setActiveNav(item.id)}
                                        className={`rounded-full px-4 py-2 text-xs transition-all duration-200 ${
                                            isActive
                                                ? "bg-[#d2f442] font-extrabold text-[#171a20]"
                                                : "font-semibold text-white/80 hover:bg-white/10 hover:text-white"
                                        }`}
                                    >
                                        {item.label}
                                    </a>
                                );
                            })}
                        </nav>

                        {/* Right Actions */}
                        <nav
                            aria-label="Akses portal"
                            className="flex shrink-0 items-center gap-1.5 sm:gap-2"
                        >
                            {auth?.user ? (
                                <Link
                                    href={dashboard()}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#d2f442] px-3 py-2 text-[11px] font-extrabold text-[#171a20] transition hover:bg-[#c6e533] sm:px-4 sm:py-2.5 sm:text-xs"
                                >
                                    <span>Dashboard</span>
                                    <FontAwesomeIcon
                                        icon={faArrowRight}
                                        className="size-3"
                                    />
                                </Link>
                            ) : (
                                <>
                                    <DropdownMenu modal={false}>
                                        <DropdownMenuTrigger asChild>
                                            <button
                                                type="button"
                                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a8c42d] sm:px-4 sm:py-2.5 sm:text-xs ${
                                                    isScrolled
                                                        ? "border border-white/15 bg-white/10 text-white hover:bg-white/20"
                                                        : "border border-white/60 bg-white/95 text-[#171a20] shadow-sm hover:bg-white"
                                                }`}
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
                                                className="cursor-pointer rounded-xl p-2.5"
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
                                                className="cursor-pointer rounded-xl p-2.5"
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
                                        href={
                                            isPpdbOpen
                                                ? register()
                                                : "#panduan-ppdb"
                                        }
                                        className="hidden items-center gap-1.5 rounded-full bg-[#d2f442] px-3.5 py-2 text-[11px] font-extrabold text-[#171a20] transition hover:bg-[#c6e533] sm:inline-flex sm:px-4 sm:py-2.5 sm:text-xs"
                                    >
                                        <FontAwesomeIcon
                                            icon={faUserPlus}
                                            className="size-3"
                                        />
                                        <span>
                                            {isPpdbOpen
                                                ? "Daftar PPDB"
                                                : "Info PPDB"}
                                        </span>
                                    </Link>
                                </>
                            )}

                            {/* Mobile Hamburger Button */}
                            <button
                                type="button"
                                aria-label={
                                    mobileMenuOpen ? "Tutup menu" : "Buka menu"
                                }
                                aria-expanded={mobileMenuOpen}
                                onClick={() =>
                                    setMobileMenuOpen((open) => !open)
                                }
                                className={`flex size-8 items-center justify-center rounded-full transition-[background-color,color,transform] duration-300 active:scale-95 lg:hidden ${
                                    isScrolled
                                        ? "bg-white/10 text-white hover:bg-white/20"
                                        : "bg-[#101318]/80 text-white hover:bg-[#101318]"
                                }`}
                            >
                                <motion.span
                                    key={mobileMenuOpen ? "close" : "open"}
                                    initial={{
                                        rotate: -90,
                                        opacity: 0,
                                        scale: 0.7,
                                    }}
                                    animate={{
                                        rotate: 0,
                                        opacity: 1,
                                        scale: 1,
                                    }}
                                    transition={{
                                        duration: 0.22,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                    className="flex items-center justify-center"
                                >
                                    <FontAwesomeIcon
                                        icon={mobileMenuOpen ? faXmark : faBars}
                                        className="size-3.5"
                                    />
                                </motion.span>
                            </button>
                        </nav>

                        {/* Animated Mobile Floating Drawer */}
                        <AnimatePresence>
                            {mobileMenuOpen && (
                                <motion.div
                                    key="mobile-drawer"
                                    initial={{
                                        opacity: 0,
                                        y: -12,
                                        scale: 0.96,
                                    }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: -10, scale: 0.97 }}
                                    transition={{
                                        duration: 0.28,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                    className="absolute inset-x-0 top-full mt-2 origin-top overflow-hidden rounded-3xl border border-white/15 bg-[#101715]/95 p-3 text-white shadow-2xl backdrop-blur-xl lg:hidden"
                                >
                                    <div className="flex flex-col gap-1">
                                        {welcomeNavLinks.map((item, idx) => (
                                            <motion.a
                                                key={item.id}
                                                href={`#${item.id}`}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{
                                                    duration: 0.22,
                                                    delay: 0.04 + idx * 0.035,
                                                    ease: [0.22, 1, 0.36, 1],
                                                }}
                                                onClick={() => {
                                                    setActiveNav(item.id);
                                                    setMobileMenuOpen(false);
                                                }}
                                                className={`rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${
                                                    activeNav === item.id
                                                        ? "bg-[#d2f442] font-bold text-[#171a20]"
                                                        : "text-white/85 hover:bg-white/10"
                                                }`}
                                            >
                                                {item.label}
                                            </motion.a>
                                        ))}
                                    </div>
                                    {!auth?.user && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{
                                                duration: 0.24,
                                                delay: 0.16,
                                            }}
                                            className="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-3"
                                        >
                                            <Link
                                                href="/ppdb/login"
                                                onClick={() =>
                                                    setMobileMenuOpen(false)
                                                }
                                                className="rounded-xl bg-white/10 px-3 py-2.5 text-center text-xs font-bold text-white transition hover:bg-white/20"
                                            >
                                                Login PPDB
                                            </Link>
                                            <Link
                                                href={
                                                    isPpdbOpen
                                                        ? register()
                                                        : "#panduan-ppdb"
                                                }
                                                onClick={() =>
                                                    setMobileMenuOpen(false)
                                                }
                                                className="rounded-xl bg-[#d2f442] px-3 py-2.5 text-center text-xs font-extrabold text-[#171a20] transition hover:bg-[#c6e533]"
                                            >
                                                {isPpdbOpen
                                                    ? "Daftar PPDB"
                                                    : "Info PPDB"}
                                            </Link>
                                        </motion.div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </header>
                </div>

                <main id="home" className="flex flex-col pt-0">
                    <section
                        id="welcome-hero"
                        className="relative isolate flex min-h-[82svh] w-full flex-col items-center justify-center overflow-hidden bg-[#dce9ee] pt-20 pb-28 sm:min-h-[92svh] sm:pb-36 lg:min-h-[100svh]"
                    >
                        <div data-hero-bg className="absolute inset-0 z-0">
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
                                className="welcome-hero-swiper h-full w-full overflow-hidden"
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
                                            loading={
                                                index === 0 ? "eager" : "lazy"
                                            }
                                            fetchPriority={
                                                index === 0 ? "high" : "auto"
                                            }
                                        />
                                    </SwiperSlide>
                                ))}
                            </Swiper>
                        </div>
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

                        <div
                            data-hero-wordmark-wrap
                            className="relative z-10 flex w-full flex-col items-center px-3 text-center"
                        >
                            <h1
                                data-hero-wordmark
                                className="landing-wordmark whitespace-nowrap text-center text-[clamp(4.4rem,23vw,23rem)] leading-[0.82] text-white/70 italic"
                            >
                                SIARISA
                            </h1>
                            <p
                                data-hero-subtitle
                                className="mt-3 max-w-md text-sm font-semibold tracking-wide text-white drop-shadow-[1px_3px_rgba(0,0,0,0.8)] sm:mt-4 sm:text-base"
                            >
                                Belajar, bertumbuh, siap berkarya.
                            </p>
                            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                                <Link
                                    data-hero-cta
                                    href={primaryCtaHref}
                                    className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-[#d2f442] px-5 text-sm font-extrabold text-[#172029] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#c8e83d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#102331]"
                                >
                                    {primaryCtaLabel}
                                    <FontAwesomeIcon
                                        icon={faArrowRight}
                                        className="size-3 transition-transform duration-200 group-hover:translate-x-1"
                                    />
                                </Link>
                                <a
                                    data-hero-cta
                                    href="#layanan-pkl"
                                    className="inline-flex min-h-11 items-center rounded-full border border-white/75 bg-[#102331]/35 px-5 text-sm font-bold text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                >
                                    Lihat layanan PKL
                                </a>
                            </div>
                        </div>

                        <div
                            data-hero-controls
                            className="absolute right-4 bottom-16 z-20 flex items-center gap-1.5 sm:right-8 sm:bottom-24 sm:gap-2 lg:right-10"
                        >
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
                        className="relative z-20 mx-auto -mt-12 w-full max-w-5xl px-4 sm:-mt-20 sm:px-6 lg:-mt-24 lg:px-0"
                    >
                        <div
                            data-summary-card
                            className="relative overflow-hidden rounded-b-[1.75rem] bg-white/95 text-[#171a20] shadow-[0_22px_60px_rgba(16,35,49,0.14)] backdrop-blur-md sm:rounded-[2rem]"
                        >
                            <div className="relative grid md:grid-cols-3 md:items-stretch">
                                <div
                                    data-summary-item
                                    className="flex flex-col justify-center px-6 py-7 sm:px-8 sm:py-8"
                                >
                                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5e7a1e]">
                                        Satu portal SIARISA
                                    </p>
                                    <h2 className="mt-2.5 max-w-[240px] text-xl font-extrabold leading-[1.18] tracking-[-0.03em] text-[#171a20] sm:text-[22px]">
                                        Dari pendaftaran sekolah hingga
                                        pengalaman PKL.
                                    </h2>
                                </div>

                                <a
                                    href="#panduan-ppdb"
                                    data-summary-item
                                    className="group relative isolate flex min-h-[190px] flex-col justify-end overflow-hidden bg-slate-900 p-5 text-white sm:min-h-[210px] sm:p-6"
                                >
                                    <img
                                        src="/images/ppdb-step-1.jpg"
                                        alt="Ilustrasi PPDB Online SIARISA"
                                        className="absolute inset-0 size-full object-cover object-center transition-[transform,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:blur-[6px]"
                                        loading="eager"
                                    />
                                    <div
                                        aria-hidden="true"
                                        className="absolute inset-0 bg-gradient-to-t from-[#0b1c18]/92 via-[#0b1c18]/45 to-[#0b1c18]/12 transition-colors duration-500 group-hover:from-[#0b1c18]/78 group-hover:via-[#0b1c18]/60 group-hover:to-[#0b1c18]/50"
                                    />
                                    {/* Default caption */}
                                    <div className="relative z-10 transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-3 group-hover:opacity-0">
                                        <h3 className="text-lg font-extrabold leading-tight tracking-[-0.02em] text-white">
                                            PPDB Online
                                        </h3>
                                        <p className="mt-1.5 max-w-[260px] text-xs leading-[1.55] text-white/85">
                                            Daftar, lengkapi berkas, dan pantau
                                            seleksi dalam satu portal.
                                        </p>
                                    </div>
                                    {/* Hover single-word reveal */}
                                    <span
                                        aria-hidden="true"
                                        className="landing-display pointer-events-none absolute inset-0 z-20 flex scale-90 items-center justify-center text-4xl font-black tracking-[0.08em] text-[#d2f442] opacity-0 drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)] transition-[opacity,transform] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-hover:opacity-100 sm:text-5xl"
                                    >
                                        PPDB
                                    </span>
                                </a>

                                <a
                                    href="#layanan-pkl"
                                    data-summary-item
                                    className="group relative isolate flex min-h-[190px] flex-col justify-end overflow-hidden bg-slate-900 p-5 text-white sm:min-h-[210px] sm:p-6"
                                >
                                    <img
                                        src="/images/welcome-journey.jpg"
                                        alt="Ilustrasi Manajemen PKL SIARISA"
                                        className="absolute inset-0 size-full object-cover object-right transition-[transform,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:blur-[6px]"
                                        loading="eager"
                                    />
                                    <div
                                        aria-hidden="true"
                                        className="absolute inset-0 bg-gradient-to-t from-[#0b1c18]/92 via-[#0b1c18]/45 to-[#0b1c18]/12 transition-colors duration-500 group-hover:from-[#0b1c18]/78 group-hover:via-[#0b1c18]/60 group-hover:to-[#0b1c18]/50"
                                    />
                                    {/* Default caption */}
                                    <div className="relative z-10 transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-3 group-hover:opacity-0">
                                        <h3 className="text-lg font-extrabold leading-tight tracking-[-0.02em] text-white">
                                            Manajemen PKL
                                        </h3>
                                        <p className="mt-1.5 max-w-[260px] text-xs leading-[1.55] text-white/85">
                                            Catat presensi dan jurnal, dapatkan
                                            bimbingan, lalu pantau hasil.
                                        </p>
                                    </div>
                                    {/* Hover single-word reveal */}
                                    <span
                                        aria-hidden="true"
                                        className="landing-display pointer-events-none absolute inset-0 z-20 flex scale-90 items-center justify-center text-4xl font-black tracking-[0.08em] text-[#d2f442] opacity-0 drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)] transition-[opacity,transform] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-hover:opacity-100 sm:text-5xl"
                                    >
                                        PKL
                                    </span>
                                </a>
                            </div>
                        </div>
                    </section>

                    <section
                        id="video-siarisa"
                        aria-labelledby="video-siarisa-title"
                        className="w-full bg-[#f5f7f0] px-4 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
                    >
                        <div className="mx-auto w-full max-w-[1600px]">
                            <div className="mx-auto mb-8 max-w-3xl text-center sm:mb-10">
                                <TextReveal
                                    as="h2"
                                    id="video-siarisa-title"
                                    text="Belajar hari ini, siap berkarya esok hari."
                                    className="landing-display text-3xl font-bold leading-[1.02] tracking-[-0.035em] sm:text-5xl lg:text-6xl"
                                />
                                <p
                                    data-video-subtitle
                                    className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-[#696d72] sm:text-base sm:leading-7"
                                >
                                    Video contoh profil pendidikan SMK sambil
                                    menyiapkan video pengenalan khusus SIARISA.
                                </p>
                            </div>

                            <ScrollReveal clipReveal>
                                <div
                                    data-video-frame
                                    className="relative aspect-video w-full overflow-hidden rounded-[1.5rem] bg-[#10233c] shadow-[0_24px_70px_rgba(16,35,49,0.16)] transition-shadow duration-300 hover:shadow-[0_32px_85px_rgba(16,35,49,0.22)] sm:rounded-[2rem]"
                                >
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
                            </ScrollReveal>
                            <p
                                data-video-caption
                                className="mt-3 text-center text-xs text-[#727a81]"
                            >
                                Video sementara dari Direktorat Pembinaan SMK;
                                dapat diganti dengan video SIARISA kapan saja.
                            </p>
                        </div>
                    </section>

                    <div className="flex w-full flex-col">
                        <CursorGrid
                            as="section"
                            id="panduan-ppdb"
                            className="w-full border-y border-white/10 py-16 sm:py-20 lg:py-24"
                        >
                            <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
                                <div className="mb-8 flex flex-col justify-between gap-5 sm:mb-10 sm:flex-row sm:items-end">
                                    <div>
                                        <TextReveal
                                            as="h2"
                                            text="MULAI PPDB DENGAN MUDAH."
                                            className="landing-display max-w-2xl text-4xl font-bold leading-[0.98] tracking-[-0.035em] text-white sm:text-6xl"
                                        />
                                        <p
                                            data-ppdb-lead
                                            className="mt-4 max-w-xl text-sm leading-6 text-white/70"
                                        >
                                            Ikuti empat langkah berikut untuk
                                            mengirim pendaftaran calon siswa.
                                        </p>
                                    </div>
                                    <Link
                                        data-ppdb-cta
                                        href={
                                            auth?.user
                                                ? apply()
                                                : isPpdbOpen
                                                  ? register()
                                                  : "#panduan-ppdb"
                                        }
                                        className="group inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#d1ff07] px-5 py-3 text-sm font-extrabold text-[#101318] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e0ff57] hover:shadow-md sm:self-auto"
                                    >
                                        {auth?.user
                                            ? "Buka Formulir"
                                            : isPpdbOpen
                                              ? "Mulai Pendaftaran"
                                              : "Lihat Informasi PPDB"}{" "}
                                        <FontAwesomeIcon
                                            icon={faArrowRight}
                                            className="size-3 text-[#101318] transition-transform duration-200 group-hover:translate-x-1"
                                        />
                                    </Link>
                                </div>
                                <div className="mb-7 grid gap-3 rounded-2xl border border-white/15 bg-white/[0.06] p-4 backdrop-blur-sm sm:mb-8 sm:grid-cols-2 sm:gap-5 sm:p-5">
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#d1ff07]">
                                            Informasi gelombang
                                        </p>
                                        {ppdbWave ? (
                                            <>
                                                <p className="mt-1 text-sm font-extrabold text-white">
                                                    {ppdbWave.name} ·{" "}
                                                    {ppdbWave.status === "open"
                                                        ? "Pendaftaran dibuka"
                                                        : ppdbWave.status ===
                                                            "upcoming"
                                                          ? "Segera dibuka"
                                                          : "Pendaftaran ditutup"}
                                                </p>
                                                <p className="mt-1 text-xs text-white/65">
                                                    {ppdbWave.open_at} –{" "}
                                                    {ppdbWave.close_at}
                                                </p>
                                            </>
                                        ) : (
                                            <p className="mt-1 text-sm font-semibold text-white/75">
                                                Jadwal gelombang belum
                                                diumumkan.
                                            </p>
                                        )}
                                    </div>
                                    <div className="border-t border-white/10 pt-3 sm:border-t-0 sm:border-l sm:pl-5 sm:pt-0">
                                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#d1ff07]">
                                            Berkas yang disiapkan
                                        </p>
                                        <p className="mt-1 text-xs leading-5 text-white/70">
                                            Kartu Keluarga, akta kelahiran,
                                            ijazah/SKL, dan pas foto. PDF, JPG,
                                            atau PNG maksimal 2 MB per berkas.
                                        </p>
                                        {majors && majors.length > 0 && (
                                            <p className="mt-2 text-xs font-semibold text-white">
                                                Program keahlian:{" "}
                                                {majors
                                                    .map((major) => major.name)
                                                    .join(" · ")}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <LayoutGrid cards={ppdbGuideCards} />
                            </div>
                        </CursorGrid>

                        <div className="w-full bg-[#f5f7f0]">
                            <Feature108
                                id="layanan"
                                badge="Layanan Terpadu · 01 — 03"
                                heading="Satu Langkah, Lebih Terarah."
                                description="Proses pendidikan dan administrasi sekolah terhubung dalam satu tempat yang mudah diakses siswa, guru, dan mitra industri."
                                tabs={featureTabs}
                            />
                        </div>

                        <CursorGrid
                            as="div"
                            className="w-full border-y border-white/10 py-6 sm:py-10"
                        >
                            <div>
                                <FeatureSteps
                                    id="layanan-pkl"
                                    features={pklJourneySteps}
                                    title="Pengalaman PKL, Tercatat dari Hari Pertama."
                                    subtitle="SIARISA menyatukan pengajuan tempat praktik, kegiatan harian, pendampingan, hingga hasil PKL dalam alur yang mudah dipantau."
                                    autoPlayInterval={4000}
                                    theme="dark"
                                />
                            </div>
                        </CursorGrid>
                    </div>

                    <section
                        id="stakeholders"
                        className="relative overflow-hidden bg-[#f5f7f0]"
                    >
                        <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
                            {/* Header Row */}
                            <div className="mb-10 flex flex-col justify-between gap-6 lg:mb-12 lg:flex-row lg:items-end">
                                <div>
                                    <TextReveal
                                        as="h2"
                                        text="SEMUA PIHAK TETAP TERHUBUNG."
                                        accentWord="TERHUBUNG."
                                        accentClassName="text-[#389B57]"
                                        className="landing-display max-w-2xl text-4xl font-bold leading-[0.98] tracking-[-0.035em] text-[#171a20] sm:text-5xl lg:text-6xl"
                                    />
                                </div>
                                <div
                                    data-stakeholders-copy
                                    className="max-w-md space-y-4"
                                >
                                    <p className="text-sm leading-7 text-[#696d72] sm:text-base">
                                        Setiap peran mendapatkan ruang kerja
                                        khusus yang saling terintegrasi,
                                        sehingga pemantauan PKL dan PPDB jadi
                                        lebih cepat dan transparan.
                                    </p>
                                    <Link
                                        href={login()}
                                        className="group inline-flex items-center gap-2 rounded-full bg-[#171a20] px-5 py-3 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-black hover:shadow-md"
                                    >
                                        Masuk ke Portal PKL{" "}
                                        <FontAwesomeIcon
                                            icon={faArrowRight}
                                            className="size-3 text-[#d2f442] transition-transform duration-200 group-hover:translate-x-1"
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
                                            data-role-card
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
                                                    className={`landing-mono text-[11px] font-bold tracking-[0.12em] uppercase ${
                                                        isFeatured
                                                            ? "text-[#d2f442]"
                                                            : "text-[#5d7422]"
                                                    }`}
                                                >
                                                    {role.badge}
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
                            <div
                                data-highlight-strip
                                className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4"
                            >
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
                                            data-highlight-item
                                            className="group flex items-center gap-3 rounded-2xl border border-black/[0.06] bg-white px-4 py-3.5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#389B57]/30 hover:shadow-md"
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

                    <CursorGrid
                        as="section"
                        id="mitra-pkl"
                        aria-labelledby="mitra-pkl-title"
                        className="scroll-mt-32 border-y border-white/10 py-14 sm:py-18 lg:py-20"
                    >
                        <div className="mx-auto mb-5 w-full max-w-7xl px-5 text-center sm:mb-7 sm:px-8">
                            <div className="mx-auto max-w-2xl">
                                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#d1ff07]">
                                    Mitra industri aktif
                                </p>
                                <h2
                                    id="mitra-pkl-title"
                                    className="landing-display mt-2 text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl"
                                >
                                    Belajar bersama mitra SIARISA
                                </h2>
                                <p className="mt-3 text-sm leading-6 text-white/60 sm:text-base">
                                    Jelajahi tempat praktik yang tercatat aktif.
                                    Ketersediaan dan kuota mengikuti gelombang
                                    PKL.
                                </p>
                            </div>
                        </div>

                        <PartnerFlexCarousel partners={pklPartners ?? []} />
                    </CursorGrid>

                    <section
                        id="faq"
                        aria-labelledby="faq-title"
                        className="border-y border-[#e5e9dd] bg-[#f5f7f0]"
                    >
                        <div className="mx-auto grid w-full max-w-7xl gap-9 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16 lg:py-24">
                            <div className="h-fit lg:sticky lg:top-28">
                                <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#61772b]">
                                    <span className="h-1.5 w-6 rounded-full bg-[#c5eb2c]" />
                                    Pusat informasi
                                </p>
                                <h2
                                    id="faq-title"
                                    className="landing-display mt-4 max-w-xl text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[#171a20] sm:text-5xl"
                                >
                                    Pertanyaan yang sering diajukan
                                </h2>
                                <p className="mt-5 max-w-md text-sm leading-7 text-[#696d72] sm:text-base">
                                    Jawaban ringkas seputar pendaftaran PPDB dan
                                    kegiatan PKL di SIARISA.
                                </p>
                                <a
                                    href="#kontak"
                                    className="mt-7 inline-flex items-center gap-3 rounded-full border border-[#dce2d3] bg-white px-4 py-3 text-sm font-bold text-[#202722] transition-colors hover:border-[#b7d45c] hover:bg-[#fbfcf7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9cbb35]"
                                >
                                    Masih ada pertanyaan?
                                    <span
                                        aria-hidden="true"
                                        className="text-[#648224]"
                                    >
                                        →
                                    </span>
                                </a>
                            </div>

                            <div
                                className="space-y-3"
                                aria-label="Daftar pertanyaan umum"
                            >
                                {faqItems.map((item, index) => {
                                    const isOpen = openFaqIndex === index;
                                    const questionId = `faq-question-${index}`;
                                    const answerId = `faq-answer-${index}`;

                                    return (
                                        <motion.article
                                            key={item.question}
                                            layout
                                            transition={{
                                                layout: {
                                                    duration: 0.28,
                                                    ease: [0.22, 1, 0.36, 1],
                                                },
                                            }}
                                            className={`overflow-hidden rounded-2xl border bg-white transition-colors duration-200 ${isOpen ? "border-[#c4dc72] shadow-[0_12px_32px_rgba(35,48,12,0.07)]" : "border-[#e1e6dc] hover:border-[#cbd7b0]"}`}
                                        >
                                            <button
                                                id={questionId}
                                                type="button"
                                                aria-expanded={isOpen}
                                                aria-controls={answerId}
                                                onClick={() =>
                                                    setOpenFaqIndex(
                                                        isOpen ? null : index,
                                                    )
                                                }
                                                className="flex w-full items-center gap-4 px-4 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9cbb35] sm:px-5 sm:py-[18px]"
                                            >
                                                <span
                                                    className={`hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[11px] font-bold tabular-nums sm:flex ${isOpen ? "bg-[#d1ff07] text-[#26310e]" : "bg-[#f1f4e8] text-[#788b4a]"}`}
                                                >
                                                    {String(index + 1).padStart(
                                                        2,
                                                        "0",
                                                    )}
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="mb-1 block text-[10px] font-bold tracking-[0.14em] text-[#81934d] uppercase">
                                                        {item.category}
                                                    </span>
                                                    <span className="block text-sm font-bold leading-6 text-[#202722] sm:text-[15px]">
                                                        {item.question}
                                                    </span>
                                                </span>
                                                <motion.span
                                                    aria-hidden="true"
                                                    animate={{
                                                        rotate: isOpen ? 45 : 0,
                                                        backgroundColor: isOpen
                                                            ? "#d1ff07"
                                                            : "#f1f4e8",
                                                    }}
                                                    transition={{
                                                        duration: 0.22,
                                                        ease: "easeOut",
                                                    }}
                                                    className="flex size-9 shrink-0 items-center justify-center rounded-full text-lg font-medium text-[#526a20]"
                                                >
                                                    +
                                                </motion.span>
                                            </button>

                                            <AnimatePresence initial={false}>
                                                {isOpen && (
                                                    <motion.div
                                                        key="answer"
                                                        id={answerId}
                                                        role="region"
                                                        aria-labelledby={
                                                            questionId
                                                        }
                                                        initial={{
                                                            height: 0,
                                                            opacity: 0,
                                                            y: -5,
                                                        }}
                                                        animate={{
                                                            height: "auto",
                                                            opacity: 1,
                                                            y: 0,
                                                        }}
                                                        exit={{
                                                            height: 0,
                                                            opacity: 0,
                                                            y: -5,
                                                        }}
                                                        transition={{
                                                            duration: 0.26,
                                                            ease: [
                                                                0.22, 1, 0.36,
                                                                1,
                                                            ],
                                                        }}
                                                        className="overflow-hidden"
                                                    >
                                                        <p className="border-t border-[#edf0e8] px-4 pb-5 pt-4 text-sm leading-7 text-[#626960] sm:ml-[60px] sm:pl-0 sm:pr-6">
                                                            {item.answer}
                                                        </p>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </motion.article>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    <section
                        id="kontak"
                        aria-labelledby="kontak-title"
                        className="border-t border-[#e5e9dd] bg-[#f5f7f0]"
                    >
                        <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 sm:py-18 lg:py-20">
                            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#61772b]">
                                        Lokasi sekolah
                                    </p>
                                    <h2
                                        id="kontak-title"
                                        className="landing-display mt-2 text-3xl font-bold tracking-[-0.03em] text-[#171a20] sm:text-4xl"
                                    >
                                        SMK Islam Terpadu Ar-Risalah Cariu
                                    </h2>
                                    <p className="mt-2 text-sm leading-6 text-[#696d72]">
                                        {publicContact?.address ||
                                            "Cariu, Kabupaten Bogor, Jawa Barat"}
                                    </p>
                                </div>
                                <a
                                    href={publicMapUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[#171a20] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#30352d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9cbb35]"
                                >
                                    <MapPin className="size-4 text-[#d1ff07]" />
                                    Buka Google Maps
                                </a>
                            </div>

                            <div className="mt-7 h-[360px] overflow-hidden rounded-3xl border border-[#dfe5d8] bg-[#e7ebe1] shadow-[0_18px_50px_rgba(26,35,22,0.1)] sm:h-[440px] lg:h-[520px]">
                                <iframe
                                    title="Peta Google Maps SMK Islam Terpadu Ar-Risalah Cariu"
                                    src={publicMapEmbedUrl}
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    allowFullScreen
                                    className="size-full border-0"
                                />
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
                                {
                                    label: "Login sekolah & PKL",
                                    href: login.url(),
                                },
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
                                { label: "Mitra PKL", href: "#mitra-pkl" },
                                { label: "Pertanyaan umum", href: "#faq" },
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
                                { label: "Kontak sekolah", href: "#kontak" },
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
                            href: login.url(),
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
                        background: "#fff",
                        ink: "#000",
                        accent: "#a9c82e",
                    }}
                    fontFamily="Viga, ui-sans-serif, sans-serif"
                    serifFamily="Viga, ui-sans-serif, sans-serif"
                    height="700px"
                />
            </div>
        </>
    );
}
