import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

export function ensureGsapRegistered() {
    if (typeof window === 'undefined' || registered) return;
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
}

export const SIARISA_EASE = {
    smooth: 'power3.out',
    cinematic: 'power4.out',
    soft: 'power2.out',
    scrub: 'none',
} as const;

export const SIARISA_DURATION = {
    fast: 0.45,
    base: 0.72,
    slow: 0.95,
} as const;

export function prefersReducedMotion(): boolean {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isCompactViewport(): boolean {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 768px)').matches;
}

export interface RevealOptions {
    y?: number;
    x?: number;
    scale?: number;
    duration?: number;
    delay?: number;
    start?: string;
    ease?: string;
}

/**
 * Smooth one-shot scroll reveal using GPU-friendly transform & opacity.
 */
export function revealOnScroll(
    target: gsap.TweenTarget,
    trigger: Element | string,
    options: RevealOptions = {},
) {
    ensureGsapRegistered();
    const compact = isCompactViewport();
    const {
        y = compact ? 18 : 30,
        x = 0,
        scale = 1,
        duration = compact ? SIARISA_DURATION.fast : SIARISA_DURATION.base,
        delay = 0,
        start = 'top 86%',
        ease = SIARISA_EASE.smooth,
    } = options;

    if (prefersReducedMotion()) {
        gsap.set(target, { autoAlpha: 1, x: 0, y: 0, scale: 1 });
        return null;
    }

    return gsap.fromTo(
        target,
        { autoAlpha: 0, x, y, scale },
        {
            autoAlpha: 1,
            x: 0,
            y: 0,
            scale: 1,
            duration,
            delay,
            ease,
            clearProps: 'transform',
            scrollTrigger: {
                trigger,
                start,
                once: true,
            },
        },
    );
}

/**
 * Staggered reveal for grouped cards, steps, or list items.
 */
export function staggerReveal(
    targets: gsap.TweenTarget,
    trigger: Element | string,
    options: RevealOptions & { stagger?: number } = {},
) {
    ensureGsapRegistered();
    const compact = isCompactViewport();
    const {
        y = compact ? 16 : 26,
        x = 0,
        scale = 0.98,
        duration = compact ? 0.5 : SIARISA_DURATION.base,
        delay = 0,
        stagger = compact ? 0.06 : 0.1,
        start = 'top 84%',
        ease = SIARISA_EASE.smooth,
    } = options;

    if (prefersReducedMotion()) {
        gsap.set(targets, { autoAlpha: 1, x: 0, y: 0, scale: 1 });
        return null;
    }

    return gsap.fromTo(
        targets,
        { autoAlpha: 0, x, y, scale },
        {
            autoAlpha: 1,
            x: 0,
            y: 0,
            scale: 1,
            duration,
            delay,
            stagger,
            ease,
            clearProps: 'transform',
            scrollTrigger: {
                trigger,
                start,
                once: true,
            },
        },
    );
}

/**
 * Cinematic word-by-word reveal for headings wrapped with [data-word-inner].
 */
export function textReveal(
    wordTargets: gsap.TweenTarget,
    trigger?: Element | string,
    options: { delay?: number; stagger?: number; duration?: number } = {},
) {
    ensureGsapRegistered();
    const { delay = 0, stagger = 0.045, duration = 0.72 } = options;

    if (prefersReducedMotion()) {
        gsap.set(wordTargets, { yPercent: 0, autoAlpha: 1 });
        return null;
    }

    return gsap.fromTo(
        wordTargets,
        { yPercent: 110, autoAlpha: 0 },
        {
            yPercent: 0,
            autoAlpha: 1,
            duration,
            delay,
            stagger,
            ease: SIARISA_EASE.cinematic,
            clearProps: 'transform',
            ...(trigger
                ? {
                      scrollTrigger: {
                          trigger,
                          start: 'top 88%',
                          once: true,
                      },
                  }
                : {}),
        },
    );
}

/**
 * Subtle scroll-scrubbed parallax movement for decorative/background elements.
 */
export function parallaxElement(
    target: gsap.TweenTarget,
    trigger: Element | string,
    options: { yPercent?: number; y?: number; start?: string; end?: string } = {},
) {
    ensureGsapRegistered();
    if (prefersReducedMotion() || isCompactViewport()) return null;

    const {
        yPercent,
        y = yPercent === undefined ? 36 : undefined,
        start = 'top bottom',
        end = 'bottom top',
    } = options;

    return gsap.to(target, {
        ...(yPercent !== undefined ? { yPercent } : { y }),
        ease: 'none',
        scrollTrigger: {
            trigger,
            start,
            end,
            scrub: 0.65,
        },
    });
}

export { gsap, ScrollTrigger };
