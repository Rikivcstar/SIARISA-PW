import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type LayoutGridCard = {
    id: number;
    content: ReactNode;
    className: string;
    thumbnail?: string;
    illustration?: ReactNode;
    alt: string;
};

export function LayoutGrid({ cards, className }: { cards: LayoutGridCard[]; className?: string }) {
    const [selected, setSelected] = useState<LayoutGridCard | null>(null);

    useEffect(() => {
        if (!selected) return;

        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setSelected(null);
        };

        window.addEventListener('keydown', closeOnEscape);
        return () => window.removeEventListener('keydown', closeOnEscape);
    }, [selected]);

    return (
        <div className={cn('relative grid auto-rows-[220px] grid-cols-1 gap-4 md:grid-cols-3 md:auto-rows-[230px]', className)}>
            {cards.map((card) => (
                <motion.button
                    key={card.id}
                    type="button"
                    layoutId={`layout-grid-card-${card.id}`}
                    onClick={() => setSelected(card)}
                    className={cn('group relative isolate overflow-hidden rounded-3xl bg-slate-900 text-left', card.className)}
                    aria-label={`Buka informasi: ${card.alt}`}
                >
                    {card.illustration ? (
                        <div className="absolute inset-0 size-full transition duration-500 group-hover:scale-105">
                            {card.illustration}
                        </div>
                    ) : (
                        <motion.img
                            layoutId={`layout-grid-image-${card.id}`}
                            src={card.thumbnail}
                            alt={card.alt}
                            className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105"
                        />
                    )}
                    <span className="absolute inset-0 bg-gradient-to-t from-[#101a25]/90 via-[#101a25]/15 to-transparent" />
                    <span className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-7">
                        <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#d2f442]">Langkah {String(card.id).padStart(2, '0')}</span>
                        <span className="landing-display block text-2xl leading-tight sm:text-3xl">{card.alt}</span>
                        <span className="mt-2 block text-xs text-white/70">Ketuk untuk melihat panduan</span>
                    </span>
                </motion.button>
            ))}

            <AnimatePresence>
                {selected && (
                    <>
                        <motion.button
                            type="button"
                            aria-label="Tutup panduan"
                            className="fixed inset-0 z-40 cursor-default bg-black/55 backdrop-blur-sm"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelected(null)}
                        />
                        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.article
                            layoutId={`layout-grid-card-${selected.id}`}
                            className="pointer-events-auto relative grid max-h-[85vh] w-full max-w-[760px] overflow-hidden rounded-3xl bg-[#142c47] shadow-2xl md:grid-cols-[1fr_1fr]"
                        >
                            {selected.illustration ? (
                                <div className="h-52 w-full md:h-full md:min-h-[360px]">
                                    {selected.illustration}
                                </div>
                            ) : (
                                <motion.img
                                    layoutId={`layout-grid-image-${selected.id}`}
                                    src={selected.thumbnail}
                                    alt={selected.alt}
                                    className="h-52 w-full object-cover md:h-full md:min-h-[360px]"
                                />
                            )}
                            <div className="flex flex-col justify-center p-6 text-white sm:p-9">
                                <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#d2f442]">Panduan PPDB · Langkah {String(selected.id).padStart(2, '0')}</p>
                                <h3 className="landing-display text-3xl leading-tight">{selected.alt}</h3>
                                <div className="mt-4 text-sm leading-6 text-white/75">{selected.content}</div>
                                <button type="button" onClick={() => setSelected(null)} className="mt-7 self-start rounded-full border border-white/25 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10">Tutup</button>
                            </div>
                        </motion.article>
                        </div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
