import { useState } from "react";
import { Building2, MapPin } from "lucide-react";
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

export default function ImageGallery({
    items,
    onSelect,
    className,
    cardClassName,
}: ImageGalleryProps) {
    const [activeId, setActiveId] = useState<ImageGalleryItem["id"] | null>(
        items[0]?.id ?? null,
    );

    if (items.length === 0) return null;

    return (
        <div
            className={cn(
                "flex h-[390px] w-full snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain pb-2 sm:h-[460px] sm:overflow-visible sm:pb-0 lg:h-[520px]",
                className,
            )}
            aria-label="Galeri mitra PKL"
        >
            {items.map((item, index) => {
                const isActive = activeId === item.id;

                return (
                    <button
                        key={item.id}
                        type="button"
                        aria-label={`Lihat detail ${item.title}`}
                        onMouseEnter={() => setActiveId(item.id)}
                        onFocus={() => setActiveId(item.id)}
                        onClick={() => onSelect?.(item)}
                        className={cn(
                            "group relative h-full min-w-[78vw] flex-[0_0_78vw] snap-center overflow-hidden rounded-[1.5rem] border text-left transition-[flex,border-color,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:min-w-0 sm:flex-1 sm:hover:flex-[2.6] sm:focus-visible:flex-[2.6]",
                            isActive ? "border-[#000]/70" : "border-white/15",
                            cardClassName,
                        )}
                    >
                        <img
                            src={item.src}
                            alt={item.alt}
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                            className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                        />
                        <span
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-b from-[#101318]/15 via-[#101318]/10 to-[#101318]/95"
                        />
                        <span
                            aria-hidden="true"
                            className="absolute inset-0 bg-[#101318]/10 transition-colors duration-300 group-hover:bg-transparent"
                        />

                        <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#101318]/55 px-3 py-1.5 text-[10px] font-bold tracking-[0.13em] text-white uppercase backdrop-blur-md sm:left-5 sm:top-5">
                            <Building2 className="size-3.5 text-[#d1ff07]" />
                            {item.eyebrow ||
                                `Mitra ${String(index + 1).padStart(2, "0")}`}
                        </span>

                        <span className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                            <span className="block text-lg font-bold leading-tight tracking-[-0.025em] text-white sm:text-xl lg:text-2xl">
                                {item.title}
                            </span>
                            {item.subtitle && (
                                <span className="mt-2 flex items-center gap-2 text-sm text-white/75">
                                    <MapPin className="size-4 shrink-0 text-[#d1ff07]" />
                                    <span className="truncate">
                                        {item.subtitle}
                                    </span>
                                </span>
                            )}
                            <span className="mt-4 inline-flex rounded-full bg-[#d1ff07] px-4 py-2 text-xs font-bold text-[#101318] transition-transform duration-300 group-hover:translate-x-1">
                                Lihat detail{" "}
                                <span aria-hidden="true" className="ml-2">
                                    →
                                </span>
                            </span>
                        </span>
                    </button>
                );
            })}
        </div>
    );
}
