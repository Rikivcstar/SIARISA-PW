import { type RefObject, useEffect } from 'react';
import {
    ensureGsapRegistered,
    gsap,
    isCompactViewport,
    parallaxElement,
    prefersReducedMotion,
    revealOnScroll,
    ScrollTrigger,
    staggerReveal,
} from '@/lib/gsap-config';

/**
 * Coordinates GSAP entrances, scroll-driven parallax, staggered reveals,
 * and ScrollTrigger refresh across the SIARISA landing page.
 */
export function useGsapWelcome(
    scopeRef: RefObject<HTMLElement | null>,
    onActiveNavChange?: (sectionId: string) => void,
) {
    useEffect(() => {
        ensureGsapRegistered();
        const scope = scopeRef.current;
        if (!scope) return;

        const reduced = prefersReducedMotion();
        const compact = isCompactViewport();

        const ctx = gsap.context(() => {
            /* 1. HERO SECTION — Cinematic Entrance Timeline */
            const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
            if (reduced) {
                gsap.set(
                    '[data-hero-nav], [data-hero-wordmark], [data-hero-subtitle], [data-hero-cta], [data-hero-controls], [data-summary-card], [data-summary-item]',
                    { autoAlpha: 1, x: 0, y: 0, scale: 1 },
                );
            } else {
                heroTl
                    .fromTo(
                        '[data-hero-nav]',
                        { autoAlpha: 0, y: -18 },
                        { autoAlpha: 1, y: 0, duration: 0.6, clearProps: 'transform' },
                    )
                    .fromTo(
                        '[data-hero-wordmark]',
                        { autoAlpha: 0, y: 42, scale: 0.96 },
                        {
                            autoAlpha: 1,
                            y: 0,
                            scale: 1,
                            duration: 0.9,
                            ease: 'power4.out',
                            clearProps: 'transform',
                        },
                        '-=0.35',
                    )
                    .fromTo(
                        '[data-hero-subtitle]',
                        { autoAlpha: 0, y: 18 },
                        { autoAlpha: 1, y: 0, duration: 0.6, clearProps: 'transform' },
                        '-=0.52',
                    )
                    .fromTo(
                        '[data-hero-cta]',
                        { autoAlpha: 0, y: 16, scale: 0.96 },
                        {
                            autoAlpha: 1,
                            y: 0,
                            scale: 1,
                            duration: 0.55,
                            stagger: 0.08,
                            clearProps: 'transform',
                        },
                        '-=0.4',
                    )
                    .fromTo(
                        '[data-hero-controls]',
                        { autoAlpha: 0, x: 14 },
                        { autoAlpha: 1, x: 0, duration: 0.5, clearProps: 'transform' },
                        '-=0.35',
                    )
                    .fromTo(
                        '[data-summary-card]',
                        { autoAlpha: 0, y: 36 },
                        { autoAlpha: 1, y: 0, duration: 0.78, clearProps: 'transform' },
                        '-=0.4',
                    )
                    .fromTo(
                        '[data-summary-item]',
                        { autoAlpha: 0, y: 16 },
                        {
                            autoAlpha: 1,
                            y: 0,
                            duration: 0.55,
                            stagger: 0.1,
                            clearProps: 'transform',
                        },
                        '-=0.48',
                    );
            }

            // Subtle scroll parallax on hero slider wrapper & decorative wave
            parallaxElement('[data-hero-bg]', '#welcome-hero', {
                yPercent: 10,
                start: 'top top',
                end: 'bottom top',
            });
            parallaxElement('[data-hero-wordmark-wrap]', '#welcome-hero', {
                y: -48,
                start: 'top top',
                end: 'bottom top',
            });

            /* 2. VIDEO SHOWCASE SECTION */
            const videoSection = scope.querySelector('#video-siarisa');
            if (videoSection) {
                revealOnScroll('[data-video-subtitle]', videoSection, {
                    y: 18,
                    delay: 0.12,
                });
                revealOnScroll('[data-video-caption]', '[data-video-frame]', {
                    y: 14,
                    delay: 0.18,
                    start: 'top 78%',
                });
            }

            /* 3. PPDB REGISTRATION CARDS — Staggered Alternating Entrance */
            const ppdbSection = scope.querySelector('#panduan-ppdb');
            if (ppdbSection) {
                revealOnScroll('[data-ppdb-lead]', ppdbSection, { y: 20, delay: 0.08 });
                revealOnScroll('[data-ppdb-cta]', ppdbSection, { y: 18, delay: 0.16 });

                const cards = ppdbSection.querySelectorAll('[data-layout-grid-card]');
                if (cards.length > 0) {
                    if (reduced) {
                        gsap.set(cards, { autoAlpha: 1, x: 0, y: 0, scale: 1 });
                    } else {
                        cards.forEach((card, idx) => {
                            const fromX = compact ? 0 : idx % 2 === 0 ? -18 : 18;
                            gsap.fromTo(
                                card,
                                { autoAlpha: 0, x: fromX, y: compact ? 18 : 28, scale: 0.97 },
                                {
                                    autoAlpha: 1,
                                    x: 0,
                                    y: 0,
                                    scale: 1,
                                    duration: 0.72,
                                    delay: idx * 0.08,
                                    ease: 'power3.out',
                                    clearProps: 'transform',
                                    scrollTrigger: {
                                        trigger: ppdbSection.querySelector('[data-layout-grid]') || ppdbSection,
                                        start: 'top 84%',
                                        once: true,
                                    },
                                },
                            );
                        });
                    }
                }
            }

            /* 4. LAYANAN TERPADU (Feature108 Tabs) */
            const layananSection = scope.querySelector('#layanan');
            if (layananSection) {
                staggerReveal('[data-feature-tab]', layananSection, {
                    y: 18,
                    stagger: 0.08,
                    start: 'top 84%',
                });
                revealOnScroll('[data-feature-panel]', layananSection, {
                    y: 30,
                    scale: 0.985,
                    delay: 0.1,
                    start: 'top 80%',
                });
            }

            /* 5. PKL EXPERIENCE & TIMELINE */
            const pklSection = scope.querySelector('#layanan-pkl');
            if (pklSection) {
                staggerReveal('[data-pkl-step]', pklSection, {
                    x: compact ? 0 : -20,
                    y: compact ? 16 : 12,
                    stagger: 0.1,
                    start: 'top 80%',
                });
                revealOnScroll('[data-pkl-media]', pklSection, {
                    x: compact ? 0 : 24,
                    y: 16,
                    scale: 0.98,
                    start: 'top 80%',
                });

                const line = pklSection.querySelector('[data-pkl-line-fill]');
                if (line && !reduced) {
                    gsap.fromTo(
                        line,
                        { scaleY: 0 },
                        {
                            scaleY: 1,
                            ease: 'none',
                            transformOrigin: 'top center',
                            scrollTrigger: {
                                trigger: pklSection,
                                start: 'top 68%',
                                end: 'bottom 68%',
                                scrub: 0.5,
                            },
                        },
                    );
                }
            }

            /* 6. CONNECTED STAKEHOLDERS SECTION */
            const stakeholdersSection = scope.querySelector('#stakeholders');
            if (stakeholdersSection) {
                revealOnScroll('[data-stakeholders-copy]', stakeholdersSection, {
                    y: 22,
                    delay: 0.1,
                });
                staggerReveal('[data-role-card]', stakeholdersSection, {
                    y: 32,
                    scale: 0.97,
                    stagger: 0.11,
                    start: 'top 82%',
                });
                staggerReveal('[data-highlight-item]', '[data-highlight-strip]', {
                    y: 20,
                    stagger: 0.08,
                    start: 'top 88%',
                });
            }

            /* 7. FOOTER SUBTLE REVEAL */
            const footer = scope.querySelector('footer');
            if (footer) {
                revealOnScroll(footer, footer, { y: 20, duration: 0.65, start: 'top 92%' });
            }

            /* 8. ACTIVE NAV INDICATOR */
            if (onActiveNavChange) {
                ['panduan-ppdb', 'layanan', 'layanan-pkl', 'mitra-pkl', 'faq', 'kontak'].forEach((id) => {
                    const el = scope.querySelector(`#${id}`);
                    if (!el) return;
                    ScrollTrigger.create({
                        trigger: el,
                        start: 'top 45%',
                        end: 'bottom 45%',
                        onEnter: () => onActiveNavChange(id),
                        onEnterBack: () => onActiveNavChange(id),
                    });
                });
            }
        }, scope);

        // Refresh ScrollTrigger positions once fonts & images settle
        const handleLoad = () => ScrollTrigger.refresh();
        window.addEventListener('load', handleLoad);
        if (document.fonts?.ready) {
            document.fonts.ready.then(() => ScrollTrigger.refresh());
        }

        return () => {
            window.removeEventListener('load', handleLoad);
            ctx.revert();
        };
    }, [scopeRef, onActiveNavChange]);
}
