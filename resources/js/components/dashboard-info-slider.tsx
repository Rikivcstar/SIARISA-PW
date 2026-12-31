import { Link } from '@inertiajs/react';
import {
    faArrowRight,
    faBullhorn,
    faBuilding,
    faCalendarDays,
    faLocationDot,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { A11y, Autoplay, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';

interface PpdbWaveInfo {
    id: number;
    name: string;
    open_at: string;
    close_at: string;
    is_open: boolean;
}

interface PklPartner {
    id: number;
    name: string;
    address: string;
    city: string | null;
}

interface DashboardInfoSliderProps {
    activePpdbWave: PpdbWaveInfo | null;
    pklPartners: PklPartner[];
}

const PARTNER_IMAGES = [
    '/images/welcome-school.jpg',
    '/images/welcome-journey.jpg',
    '/images/welcome-students.jpg',
    '/images/slider1.png',
] as const;

export function DashboardInfoSlider({
    activePpdbWave,
    pklPartners,
}: DashboardInfoSliderProps) {
    const notice = activePpdbWave
        ? {
            title: activePpdbWave.is_open
                ? `${activePpdbWave.name} sedang dibuka`
                : `Informasi ${activePpdbWave.name}`,
            description: activePpdbWave.is_open
                ? `Pendaftaran calon siswa berlangsung hingga ${activePpdbWave.close_at}. Cek informasi dan status pendaftaran melalui portal PPDB.`
                : `Jadwal gelombang ini ${activePpdbWave.open_at} sampai ${activePpdbWave.close_at}. Lihat informasi PPDB di portal SIARISA.`,
            label: activePpdbWave.is_open ? 'PENDAFTARAN PPDB' : 'INFO PPDB',
        }
        : {
            title: 'PPDB dan PKL dalam satu portal',
            description:
                'Pantau informasi pendaftaran, mitra praktik, dan aktivitas PKL langsung dari SIARISA.',
            label: 'INFORMASI SIARISA',
        };

    const slides = [
        {
            type: 'notice' as const,
            id: 'notice',
            image: '/images/welcome-school.jpg',
            ...notice,
        },
        ...(pklPartners.length > 0
            ? pklPartners.map((partner, idx) => ({
                type: 'partner' as const,
                id: `partner-${partner.id}`,
                title: partner.name,
                description: [partner.address, partner.city]
                    .filter(Boolean)
                    .join(', '),
                label: 'MITRA TEMPAT PKL',
                image: PARTNER_IMAGES[idx % PARTNER_IMAGES.length],
            }))
            : [
                {
                    type: 'partner' as const,
                    id: 'partner-empty',
                    title: 'Mitra PKL SIARISA',
                    description:
                        'Informasi mitra tempat praktik akan tampil di sini saat mitra aktif tersedia.',
                    label: 'MITRA TEMPAT PKL',
                    image: '/images/welcome-journey.jpg',
                },
            ]),
    ];

    return (
        <section aria-label="Informasi terbaru dan mitra PKL">
            <Swiper
                modules={[A11y, Autoplay, Pagination]}
                slidesPerView={1}
                loop={slides.length > 1}
                autoplay={
                    slides.length > 1
                        ? { delay: 6000, disableOnInteraction: false }
                        : false
                }
                pagination={{ clickable: true }}
                a11y={{
                    prevSlideMessage: 'Informasi sebelumnya',
                    nextSlideMessage: 'Informasi berikutnya',
                }}
                className="dashboard-info-swiper"
            >
                {slides.map((slide, index) => (
                    <SwiperSlide key={slide.id}>
                        <article className="group relative isolate flex min-h-56 overflow-hidden rounded-[1.75rem] border border-white/20 bg-[#0b1f18] px-5 py-6 text-white shadow-[0_20px_50px_rgba(0,0,0,0.35)] ring-1 ring-white/15 ring-inset sm:min-h-64 sm:px-8 sm:py-7">
                            {/* Full-bleed background image */}
                            <img
                                src={slide.image}
                                alt=""
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 -z-30 size-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                            />

                            {/* Dark gradient readability scrim */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 -z-20 bg-gradient-to-r from-[#061410]/90 via-[#0a231b]/65 to-[#061410]/25"
                            />

                            {/* Glossy glass top reflection & subtle inner frost */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(135deg,rgba(255,255,255,0.22)_0%,rgba(255,255,255,0.06)_30%,rgba(255,255,255,0)_52%,rgba(210,244,66,0.06)_100%)]"
                            />
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/55 to-transparent"
                            />

                            {/* Foreground content */}
                            <div className="relative z-10 flex w-full flex-col justify-between gap-6 sm:flex-row sm:items-center sm:gap-8">
                                <div className="min-w-0 flex-1">
                                    <div className="mb-3.5 flex flex-wrap items-center gap-2">
                                        <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-3 py-1 backdrop-blur-md">
                                            <FontAwesomeIcon
                                                icon={
                                                    slide.type === 'notice'
                                                        ? faBullhorn
                                                        : faBuilding
                                                }
                                                className="size-3 text-[#d2f442]"
                                            />
                                            <span className="text-[10px] font-extrabold tracking-[0.18em] text-white sm:text-[11px]">
                                                {slide.label}
                                            </span>
                                        </span>

                                        <span className="rounded-full border border-white/20 bg-black/25 px-2.5 py-1 text-[10px] font-bold tracking-[0.08em] text-white/85 tabular-nums backdrop-blur-md">
                                            {String(index + 1).padStart(2, '0')} /{' '}
                                            {String(slides.length).padStart(2, '0')}
                                        </span>
                                    </div>

                                    <div className="max-w-2xl">
                                        <h2 className="text-xl font-extrabold leading-tight tracking-[-0.03em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.4)] sm:text-[1.85rem]">
                                            {slide.title}
                                        </h2>
                                        <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-white/85 sm:text-sm">
                                            {slide.type === 'partner' && (
                                                <FontAwesomeIcon
                                                    icon={faLocationDot}
                                                    className="mr-2 text-[#d2f442]"
                                                />
                                            )}
                                            {slide.description}
                                        </p>
                                    </div>

                                    {slide.type === 'notice' && (
                                        <Link
                                            href="/ppdb/results"
                                            className="mt-5 inline-flex w-fit items-center gap-2 rounded-full border border-[#d2f442]/45 bg-[#d2f442]/90 px-4 py-2 text-xs font-extrabold text-[#111f19] shadow-lg backdrop-blur-md transition hover:bg-[#d2f442] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d2f442]"
                                        >
                                            Lihat informasi PPDB
                                            <FontAwesomeIcon
                                                icon={faArrowRight}
                                                className="size-3"
                                            />
                                        </Link>
                                    )}
                                </div>

                                {/* Right frosted glass status emblem */}
                                <div className="relative hidden shrink-0 sm:flex">
                                    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-5 py-4 text-center shadow-[0_12px_32px_rgba(0,0,0,0.28)] backdrop-blur-xl ring-1 ring-white/15 ring-inset">
                                        <span className="flex size-12 items-center justify-center rounded-xl border border-white/20 bg-black/25 text-[#d2f442] shadow-inner">
                                            <FontAwesomeIcon
                                                icon={
                                                    slide.type === 'notice'
                                                        ? faCalendarDays
                                                        : faBuilding
                                                }
                                                className="size-5"
                                            />
                                        </span>
                                        <div>
                                            <span className="block text-[9px] font-extrabold tracking-[0.2em] text-white/90">
                                                SIARISA
                                            </span>
                                            <span className="mt-0.5 block rounded-full border border-white/20 bg-white/12 px-2.5 py-0.5 text-[9px] font-bold tracking-[0.12em] text-[#d2f442]">
                                                {slide.type === 'notice'
                                                    ? 'PPDB TERPADU'
                                                    : 'MITRA RESMI'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </article>
                    </SwiperSlide>
                ))}
            </Swiper>
        </section>
    );
}
