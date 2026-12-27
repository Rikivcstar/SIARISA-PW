import { type ReactNode, useEffect, useRef } from 'react';
import {
    ensureGsapRegistered,
    gsap,
    prefersReducedMotion,
    revealOnScroll,
} from '@/lib/gsap-config';

interface ScrollRevealProps {
    children: ReactNode;
    className?: string;
    y?: number;
    x?: number;
    scale?: number;
    delay?: number;
    duration?: number;
    start?: string;
    clipReveal?: boolean;
}

export function ScrollReveal({
    children,
    className,
    y = 28,
    x = 0,
    scale = 1,
    delay = 0,
    duration = 0.75,
    start = 'top 86%',
    clipReveal = false,
}: ScrollRevealProps) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        ensureGsapRegistered();
        const el = ref.current;
        if (!el) return;

        const ctx = gsap.context(() => {
            if (clipReveal) {
                if (prefersReducedMotion()) {
                    gsap.set(el, { autoAlpha: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0% round 2rem)' });
                    return;
                }
                gsap.fromTo(
                    el,
                    {
                        autoAlpha: 0.4,
                        scale: 0.96,
                        clipPath: 'inset(6% 4% 6% 4% round 2rem)',
                    },
                    {
                        autoAlpha: 1,
                        scale: 1,
                        clipPath: 'inset(0% 0% 0% 0% round 2rem)',
                        duration: 0.9,
                        delay,
                        ease: 'power3.out',
                        clearProps: 'clipPath,transform',
                        scrollTrigger: {
                            trigger: el,
                            start,
                            once: true,
                        },
                    },
                );
            } else {
                revealOnScroll(el, el, { y, x, scale, delay, duration, start });
            }
        }, el);

        return () => ctx.revert();
    }, [y, x, scale, delay, duration, start, clipReveal]);

    return (
        <div ref={ref} className={className}>
            {children}
        </div>
    );
}
