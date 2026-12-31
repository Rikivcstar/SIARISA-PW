import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';

/* -------------------------------------------------------
 * Konfigurasi Warna & Durasi (Ubah di sini dengan mudah)
 * ------------------------------------------------------- */
const SPLASH_CONFIG = {
    text: 'SIARISA',
    subtitle: 'SMK AR-RISALAH CARIU',
    colors: {
        background: '#0a0a0a', // Hitam bersih selaras navbar/sistem
        stroke: '#ffffff', // Warna garis goresan tulisan
        fill: '#ffffff', // Warna isi huruf setelah selesai ditulis
        accent: '#d2f442', // Aksen utama SIARISA (lime)
        muted: 'rgba(255, 255, 255, 0.5)', // Subjudul & angka %
    },
    /** Total durasi timeline ≤ 2.5 detik */
    timing: {
        drawDuration: 1.25, // Durasi goresan seperti sedang menulis
        fillDuration: 0.45, // Durasi efek cat/isi warna huruf
        holdAfterReady: 0.16, // Jeda singkat di 100%
        exitDuration: 0.55, // Durasi layar bergeser ke atas
        reducedFadeDuration: 0.4, // Durasi fade untuk prefers-reduced-motion
    },
} as const;

export function LoadingScreen() {
    const [isDone, setIsDone] = useState(false);
    const overlayRef = useRef<HTMLDivElement>(null);
    const strokeTextRef = useRef<SVGTextElement>(null);
    const fillTextRef = useRef<SVGTextElement>(null);
    const brushLineRef = useRef<HTMLDivElement>(null);
    const subtitleRef = useRef<HTMLParagraphElement>(null);
    const barRef = useRef<HTMLDivElement>(null);
    const percentRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const overlay = overlayRef.current;
        const strokeText = strokeTextRef.current;
        const fillText = fillTextRef.current;
        if (!overlay || !strokeText || !fillText) return;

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
                gsap.set(strokeText, { strokeDashoffset: 0, autoAlpha: 1 });
                gsap.set(fillText, { autoAlpha: 1 });
                gsap.set(subtitleRef.current, { autoAlpha: 1, y: 0 });
                gsap.set(brushLineRef.current, { scaleX: 1 });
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

            const dashLength = 900;
            const progressState = { value: 0 };

            // State awal: tulisan belum tergores & belum terisi warna
            gsap.set(strokeText, {
                strokeDasharray: dashLength,
                strokeDashoffset: dashLength,
                autoAlpha: 1,
            });
            gsap.set(fillText, { autoAlpha: 0 });
            gsap.set(brushLineRef.current, {
                scaleX: 0,
                transformOrigin: 'left center',
            });
            gsap.set(subtitleRef.current, { autoAlpha: 0, y: 8 });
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

            // 1. Goresan outline huruf seperti sedang menulis
            tl.to(strokeText, {
                strokeDashoffset: 0,
                duration: SPLASH_CONFIG.timing.drawDuration,
                ease: 'power2.inOut',
            })
                // 2. Efek cat/isi warna putih mengisi tulisan + garis aksen lime
                .to(
                    fillText,
                    {
                        autoAlpha: 1,
                        duration: SPLASH_CONFIG.timing.fillDuration,
                        ease: 'power2.out',
                    },
                    '-=0.32',
                )
                .to(
                    brushLineRef.current,
                    {
                        scaleX: 1,
                        duration: 0.45,
                        ease: 'power3.out',
                    },
                    '-=0.4',
                )
                .to(
                    subtitleRef.current,
                    {
                        autoAlpha: 1,
                        y: 0,
                        duration: 0.3,
                        ease: 'power2.out',
                    },
                    '-=0.32',
                )
                // Progress bar & persentase berjalan selaras animasi menulis
                .to(
                    progressState,
                    {
                        value: 92,
                        duration: 1.45,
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
            {/* Handwriting / Brush-Stroke SVG Wordmark */}
            <div className="flex w-full max-w-2xl flex-col items-center">
                <svg
                    viewBox="0 0 820 180"
                    className="h-auto w-full max-w-[300px] overflow-visible sm:max-w-[460px] md:max-w-[560px]"
                    aria-hidden="true"
                >
                    {/* Layer 1: Stroke outline yang digambar bertahap */}
                    <text
                        ref={strokeTextRef}
                        x="50%"
                        y="56%"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="transparent"
                        stroke={SPLASH_CONFIG.colors.stroke}
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="landing-wordmark italic"
                        style={{
                            fontSize: '128px',
                            fontWeight: 900,
                            letterSpacing: '0.06em',
                        }}
                    >
                        {SPLASH_CONFIG.text}
                    </text>

                    {/* Layer 2: Isi warna solid yang masuk halus seperti efek cat */}
                    <text
                        ref={fillTextRef}
                        x="50%"
                        y="56%"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill={SPLASH_CONFIG.colors.fill}
                        className="landing-wordmark italic"
                        style={{
                            fontSize: '128px',
                            fontWeight: 900,
                            letterSpacing: '0.06em',
                            opacity: 0,
                        }}
                    >
                        {SPLASH_CONFIG.text}
                    </text>
                </svg>

                {/* Garis sapuan aksen lime SIARISA di bawah teks */}
                <div
                    ref={brushLineRef}
                    className="mt-1 h-[3px] w-28 rounded-full sm:w-40"
                    style={{
                        backgroundColor: SPLASH_CONFIG.colors.accent,
                        transform: 'scaleX(0)',
                    }}
                />

                <p
                    ref={subtitleRef}
                    className="mt-4 text-[10px] font-semibold tracking-[0.28em] uppercase sm:text-xs"
                    style={{ color: SPLASH_CONFIG.colors.muted }}
                >
                    {SPLASH_CONFIG.subtitle}
                </p>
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
