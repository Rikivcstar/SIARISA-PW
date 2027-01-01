import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';

/* -------------------------------------------------------
 * Konfigurasi Warna & Durasi (Ubah di sini dengan mudah)
 * ------------------------------------------------------- */
const SPLASH_CONFIG = {
    text: 'SIARISA',
    colors: {
        background: '#0a0a0a', // Hitam bersih selaras navbar/sistem
        stroke: '#ffffff', // Warna garis goresan tulisan
        fill: '#ffffff', // Warna isi huruf setelah selesai ditulis
        accent: '#d2f442', // Aksen utama SIARISA (lime)
        muted: 'rgba(255, 255, 255, 0.5)', // Subjudul & angka %
    },
    /** Total durasi timeline ≤ 2.5 detik */
    timing: {
        drawDuration: 1.25,
        fillDuration: 0.45,
        holdAfterReady: 0.16, // Jeda singkat di 100%
        exitDuration: 0.55, // Durasi layar bergeser ke atas
        reducedFadeDuration: 0.4, // Durasi fade untuk prefers-reduced-motion
    },
} as const;

export function LoadingScreen() {
    const [isDone, setIsDone] = useState(false);
    const overlayRef = useRef<HTMLDivElement>(null);
    const outlinePathRef = useRef<SVGPathElement>(null);
    const strokeTextRef = useRef<SVGTextElement>(null);
    const fillTextRef = useRef<SVGTextElement>(null);
    const barRef = useRef<HTMLDivElement>(null);
    const percentRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const overlay = overlayRef.current;
        const outlinePath = outlinePathRef.current;
        const strokeText = strokeTextRef.current;
        const fillText = fillTextRef.current;
        if (!overlay || !outlinePath || !strokeText || !fillText) return;

        // 1. Kunci scroll selama loading
        const prevHtmlOverflow = document.documentElement.style.overflow;
        const prevBodyOverflow = document.body.style.overflow;
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';

        const restoreScroll = () => {
            document.documentElement.style.overflow = prevHtmlOverflow;
            document.body.style.overflow = prevBodyOverflow;
        };

        // Pantau kesiapan halaman
        let pageReady = document.readyState === 'complete';
        const onWindowLoad = () => {
            pageReady = true;
        };
        if (!pageReady) {
            window.addEventListener('load', onWindowLoad, { once: true });
        }

        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;

        const ctx = gsap.context(() => {
            const setPercent = (value: number) => {
                const clamped = Math.round(Math.max(0, Math.min(100, value)));
                if (percentRef.current) {
                    percentRef.current.textContent = `${clamped}%`;
                }
            };

            // Mode aksesibilitas: prefers-reduced-motion
            if (reducedMotion) {
                gsap.set(outlinePath, { strokeDashoffset: 0, autoAlpha: 1 });
                gsap.set(strokeText, { strokeDashoffset: 0, autoAlpha: 1 });
                gsap.set(fillText, { autoAlpha: 1 });
                gsap.set(barRef.current, { scaleX: 1 });
                setPercent(100);

                gsap.to(overlay, {
                    autoAlpha: 0,
                    duration: SPLASH_CONFIG.timing.reducedFadeDuration,
                    delay: 0.15,
                    ease: 'power2.out',
                    onComplete: () => {
                        restoreScroll();
                        setIsDone(true);
                    },
                });
                return;
            }

            const outlineDashLength = 1200;
            const wordmarkDashLength = 600;
            const progressState = { value: 0 };

            // Bentuk kerangka terlebih dahulu, lalu gambar outline tulisan dan isi hurufnya.
            gsap.set(outlinePath, {
                strokeDasharray: outlineDashLength,
                strokeDashoffset: outlineDashLength,
                autoAlpha: 1,
            });
            gsap.set(strokeText, {
                strokeDasharray: wordmarkDashLength,
                strokeDashoffset: wordmarkDashLength,
                autoAlpha: 1,
            });
            gsap.set(fillText, { autoAlpha: 0 });
            gsap.set(barRef.current, { scaleX: 0, transformOrigin: 'left center' });

            const exitSplash = () => {
                gsap.to(overlay, {
                    yPercent: -100,
                    duration: SPLASH_CONFIG.timing.exitDuration,
                    ease: 'power4.inOut',
                    onComplete: () => {
                        restoreScroll();
                        setIsDone(true);
                    },
                });
            };

            const finishWhenReady = () => {
                const completeProgress = () => {
                    gsap.to(progressState, {
                        value: 100,
                        duration: 0.15,
                        ease: 'power2.out',
                        onUpdate: () => {
                            setPercent(progressState.value);
                            if (barRef.current) {
                                gsap.set(barRef.current, {
                                    scaleX: progressState.value / 100,
                                });
                            }
                        },
                        onComplete: () => {
                            gsap.delayedCall(
                                SPLASH_CONFIG.timing.holdAfterReady,
                                exitSplash,
                            );
                        },
                    });
                };

                if (pageReady) {
                    completeProgress();
                } else {
                    const fallbackTimer = window.setTimeout(completeProgress, 420);
                    window.addEventListener(
                        'load',
                        () => {
                            window.clearTimeout(fallbackTimer);
                            completeProgress();
                        },
                        { once: true },
                    );
                }
            };

            const tl = gsap.timeline({
                onComplete: finishWhenReady,
            });

            // Kerangka lencana terbentuk, kemudian SIARISA tergambar seperti animasi awal.
            tl.to(outlinePath, {
                strokeDashoffset: 0,
                duration: SPLASH_CONFIG.timing.drawDuration,
                ease: 'power2.inOut',
            })
                .to(strokeText, {
                    strokeDashoffset: 0,
                    duration: 0.85,
                    ease: 'power2.inOut',
                })
                .to(fillText, {
                    autoAlpha: 1,
                    duration: SPLASH_CONFIG.timing.fillDuration,
                    ease: 'power3.out',
                }, '-=0.28')
                // Progress bar berjalan bersamaan dengan urutan animasi.
                .to(
                    progressState,
                    {
                        value: 92,
                        duration: 2.1,
                        ease: 'power2.inOut',
                        onUpdate: () => {
                            setPercent(progressState.value);
                            if (barRef.current) {
                                gsap.set(barRef.current, {
                                    scaleX: progressState.value / 100,
                                });
                            }
                        },
                    },
                    0,
                );
        }, overlay);

        return () => {
            window.removeEventListener('load', onWindowLoad);
            restoreScroll();
            ctx.revert();
        };
    }, []);

    if (isDone) return null;

    return (
        <div
            ref={overlayRef}
            role="status"
            aria-live="polite"
            aria-label="Memuat SIARISA"
            className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden px-6 select-none"
            style={{ backgroundColor: SPLASH_CONFIG.colors.background }}
        >
            <div className="relative flex aspect-[25/26] w-full max-w-[min(68vw,360px)] items-center justify-center">
                <svg
                    viewBox="0 0 500 520"
                    className="absolute inset-0 z-10 size-full overflow-visible drop-shadow-[0_0_14px_rgba(210,244,66,0.45)]"
                    role="img"
                    aria-label="Animasi logo SIARISA"
                >
                    <path
                        ref={outlinePathRef}
                        pathLength={1200}
                        d="M250 8 C309 25 392 55 467 103 C481 112 489 126 489 145 L483 294 C480 361 448 411 398 449 C357 481 304 503 250 512 C196 503 143 481 102 449 C52 411 20 361 17 294 L11 145 C11 126 19 112 33 103 C108 55 191 25 250 8 Z"
                        fill="none"
                        stroke={SPLASH_CONFIG.colors.accent}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <text
                        ref={strokeTextRef}
                        pathLength={600}
                        x="250"
                        y="270"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="transparent"
                        stroke={SPLASH_CONFIG.colors.stroke}
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="italic"
                        style={{ fontSize: 59, fontWeight: 900, letterSpacing: '0.05em' }}
                    >
                        {SPLASH_CONFIG.text}
                    </text>
                    <text
                        ref={fillTextRef}
                        x="250"
                        y="270"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill={SPLASH_CONFIG.colors.fill}
                        className="italic"
                        style={{ fontSize: 59, fontWeight: 900, letterSpacing: '0.05em', opacity: 0 }}
                    >
                        {SPLASH_CONFIG.text}
                    </text>
                </svg>
            </div>

            {/* Thin Progress Bar & 0–100% Counter */}
            <div className="absolute inset-x-0 bottom-10 mx-auto flex w-full max-w-[200px] flex-col items-center gap-2 sm:bottom-12 sm:max-w-[240px]">
                <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/15">
                    <div
                        ref={barRef}
                        className="h-full w-full rounded-full"
                        style={{
                            backgroundColor: SPLASH_CONFIG.colors.accent,
                            transform: 'scaleX(0)',
                        }}
                    />
                </div>
                <span
                    ref={percentRef}
                    className="text-[11px] font-semibold tracking-[0.2em] tabular-nums"
                    style={{ color: SPLASH_CONFIG.colors.muted }}
                >
                    0%
                </span>
            </div>
        </div>
    );
}

export default LoadingScreen;
