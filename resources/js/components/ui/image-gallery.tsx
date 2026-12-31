import { useState } from "react";
import { ArrowDownRight, ArrowLeft, ArrowRight, Building2, Grid2X2, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ImageGalleryItem {
    id: number | string;
    src: string;
    alt: string;
    title: string;
    subtitle?: string | null;
    eyebrow?: string;
}

interface ImageGalleryProps {
    items: ImageGalleryItem[];
    onSelect?: (item: ImageGalleryItem) => void;
    className?: string;
    cardClassName?: string;
}

export default function ImageGallery({ items, onSelect, className, cardClassName }: ImageGalleryProps) {
    const [activeIndex, setActiveIndex] = useState(0);
    const [gridMode, setGridMode] = useState(false);

    if (items.length === 0) return null;

    const moveActive = (step: number) => {
        setActiveIndex((index) => (index + step + items.length) % items.length);
    };

    return (
        <section
            className={cn(
                "relative isolate min-h-[610px] overflow-hidden rounded-[1.5rem] border border-white/[0.08] bg-[#0f0e14] text-[#e7e4ee] sm:min-h-[670px] sm:rounded-[2rem]",
                className,
            )}
            aria-label="Galeri mitra PKL"
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 opacity-80"
                style={{
                    background:
                        "radial-gradient(ellipse at 50% 76%, rgba(17, 100, 105, .28), transparent 46%), radial-gradient(ellipse at 8% 56%, rgba(116, 38, 48, .18), transparent 32%), radial-gradient(ellipse at 92% 52%, rgba(43, 40, 125, .22), transparent 33%)",
                }}
            />

            <div className="absolute inset-x-5 top-5 z-20 flex items-center justify-between text-[9px] font-semibold tracking-[0.14em] text-white/60 uppercase sm:inset-x-8 sm:top-7 sm:text-[10px]">
                <span className="hidden sm:inline">SIARISA / MITRA PKL</span>
                <span className="sm:hidden">MITRA PKL</span>
                <button
                    type="button"
                    onClick={() => setGridMode((value) => !value)}
                    aria-pressed={gridMode}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 transition-colors hover:border-[#d1ff07]/50 hover:text-[#d1ff07]"
                >
                    <Grid2X2 className="size-3.5" />
                    {gridMode ? "GALERI" : "DAFTAR MITRA"}
                </button>
            </div>

            {gridMode ? (
                <div className="relative z-10 grid min-h-[610px] grid-cols-2 gap-3 px-5 pb-24 pt-20 sm:min-h-[670px] sm:grid-cols-3 sm:gap-4 sm:px-8 sm:pb-28 sm:pt-24 lg:grid-cols-4">
                    {items.map((item, index) => (
                        <button
                            key={item.id}
                            type="button"
                            onMouseEnter={() => setActiveIndex(index)}
                            onFocus={() => setActiveIndex(index)}
                            onClick={() => onSelect?.(item)}
                            className={cn(
                                "group relative min-h-40 overflow-hidden rounded-xl border border-white/10 text-left sm:min-h-48 sm:rounded-2xl",
                                cardClassName,
                            )}
                        >
                            <img src={item.src} alt={item.alt} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                            <span className="absolute inset-0 bg-gradient-to-t from-[#0b0b10]/95 via-[#0b0b10]/15 to-transparent" />
                            <span className="absolute inset-x-3 bottom-3 text-xs font-semibold leading-snug text-white sm:inset-x-4 sm:bottom-4 sm:text-sm">{item.title}</span>
                        </button>
                    ))}
                </div>
            ) : (
                <>
                    <div className="absolute inset-x-0 top-[18%] flex h-[52%] items-stretch gap-2 px-3 sm:top-[19%] sm:h-[54%] sm:gap-2.5 sm:px-5 lg:px-8">
                        {items.map((item, index) => {
                            const active = index === activeIndex;

                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    aria-label={`Pilih ${item.title}`}
                                    aria-current={active ? "true" : undefined}
                                    onMouseEnter={() => setActiveIndex(index)}
                                    onFocus={() => setActiveIndex(index)}
                                    onClick={() => onSelect?.(item)}
                                    className={cn(
                                        "group relative min-w-0 flex-1 overflow-hidden rounded-xl border bg-[#191820] text-left transition-[flex,border-color,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:rounded-2xl lg:rounded-[1.25rem]",
                                        active ? "flex-[2.35] border-[#d1ff07]/60" : "border-white/10 hover:border-white/25",
                                        cardClassName,
                                    )}
                                >
                                    <img
                                        src={item.src}
                                        alt={item.alt}
                                        loading="lazy"
                                        decoding="async"
                                        draggable={false}
                                        className={cn(
                                            "absolute inset-0 size-full object-cover transition-[transform,filter] duration-700",
                                            active ? "scale-100 saturate-100" : "scale-[1.03] saturate-[.72] group-hover:saturate-100",
                                        )}
                                    />
                                    <span aria-hidden="true" className={cn("absolute inset-0 transition-colors duration-500", active ? "bg-[#0b0b10]/10" : "bg-[#0b0b10]/30")} />
                                    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-[#0b0b10]/40 via-transparent to-[#0b0b10]/95" />

                                    <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#101116]/65 px-2.5 py-1.5 text-[8px] font-bold tracking-[0.12em] text-white uppercase backdrop-blur-md sm:left-4 sm:top-4 sm:gap-2 sm:px-3 sm:text-[9px]">
                                        <Building2 className="size-3 text-[#d1ff07]" />
                                        {item.eyebrow || `MITRA ${String(index + 1).padStart(2, "0")}`}
                                    </span>

                                    <span className="absolute inset-x-0 bottom-0 p-3 sm:p-4 lg:p-5">
                                        <span className="block text-xs font-bold leading-tight tracking-[-0.02em] text-white sm:text-base lg:text-xl">
                                            {item.title}
                                        </span>
                                        <span className="mt-2 flex items-center gap-1.5 text-[10px] text-white/70 sm:text-xs">
                                            <MapPin className="size-3 shrink-0 text-[#d1ff07]" />
                                            <span className="truncate">{item.subtitle || "Mitra PKL SIARISA"}</span>
                                        </span>
                                        {active && (
                                            <span className="mt-3 inline-flex items-center gap-1 text-[9px] font-bold tracking-[0.12em] text-[#d1ff07] uppercase sm:mt-4 sm:text-[10px]">
                                                Lihat detail <ArrowDownRight className="size-3.5" />
                                            </span>
                                        )}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="absolute inset-x-5 bottom-[4.5rem] z-10 flex items-end justify-center gap-4 sm:bottom-[4.75rem] sm:gap-8">
                        <div className="hidden min-w-0 flex-1 items-center gap-3 text-[9px] font-semibold tracking-[0.12em] text-white/35 uppercase sm:flex">
                            <span className="size-1.5 rounded-full bg-[#d1ff07]" />
                            <span>Tempat praktik terdaftar</span>
                        </div>
                        <div className="min-w-0 text-center">
                            <p className="text-[9px] font-bold tracking-[0.16em] text-[#d1ff07] uppercase sm:text-[10px]">
                                Mitra {String(activeIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                            </p>
                            <h3 className="landing-display mt-1 truncate text-lg font-bold tracking-[-0.035em] text-white sm:text-2xl lg:text-3xl">
                                {items[activeIndex]?.title}
                            </h3>
                            <p className="mt-1 truncate text-xs text-white/55 sm:text-sm">{items[activeIndex]?.subtitle}</p>
                        </div>
                        <div className="hidden flex-1 items-center justify-end gap-2 sm:flex">
                            {items.map((item, index) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    aria-label={`Tampilkan mitra ${index + 1}`}
                                    aria-current={index === activeIndex ? "true" : undefined}
                                    onClick={() => setActiveIndex(index)}
                                    className={cn("h-1.5 rounded-full transition-all", index === activeIndex ? "w-8 bg-[#d1ff07]" : "w-1.5 bg-white/25 hover:bg-white/55")}
                                />
                            ))}
                        </div>
                    </div>
                </>
            )}

            <div className="absolute inset-x-5 bottom-4 z-20 flex items-center justify-between border-t border-white/10 pt-3 text-[9px] font-semibold tracking-[0.12em] text-white/45 uppercase sm:inset-x-8 sm:bottom-5 sm:text-[10px]">
                <span className="hidden sm:inline">Eksplorasi mitra</span>
                <span className="sm:hidden">{String(items.length).padStart(2, "0")} mitra aktif</span>
                <div className="flex items-center gap-2">
                    <button type="button" onClick={() => moveActive(-1)} aria-label="Mitra sebelumnya" className="grid size-8 place-items-center rounded-full border border-white/15 text-white transition hover:border-[#d1ff07]/60 hover:text-[#d1ff07] sm:size-9">
                        <ArrowLeft className="size-4" />
                    </button>
                    <button type="button" onClick={() => moveActive(1)} aria-label="Mitra berikutnya" className="grid size-8 place-items-center rounded-full border border-white/15 text-white transition hover:border-[#d1ff07]/60 hover:text-[#d1ff07] sm:size-9">
                        <ArrowRight className="size-4" />
                    </button>
                </div>
                <span className="hidden sm:inline">© SIARISA</span>
            </div>
        </section>
    );
}
