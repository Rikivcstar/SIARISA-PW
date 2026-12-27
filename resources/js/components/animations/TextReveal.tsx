import { type ElementType, useEffect, useRef } from 'react';
import { ensureGsapRegistered, gsap, textReveal } from '@/lib/gsap-config';
import { cn } from '@/lib/utils';

interface TextRevealProps {
    text: string;
    as?: ElementType;
    id?: string;
    className?: string;
    /** Animate immediately on mount (for Hero) instead of waiting for ScrollTrigger */
    immediate?: boolean;
    delay?: number;
    stagger?: number;
    accentWord?: string;
    accentClassName?: string;
}

export function TextReveal({
    text,
    as: Tag = 'h2',
    id,
    className,
    immediate = false,
    delay = 0,
    stagger = 0.05,
    accentWord,
    accentClassName,
}: TextRevealProps) {
    const containerRef = useRef<HTMLElement>(null);
    const words = text.split(' ').filter(Boolean);

    useEffect(() => {
        ensureGsapRegistered();
        const el = containerRef.current;
        if (!el) return;

        const ctx = gsap.context(() => {
            const wordNodes = el.querySelectorAll('[data-word-inner]');
            if (wordNodes.length === 0) return;
            textReveal(wordNodes, immediate ? undefined : el, {
                delay,
                stagger,
            });
        }, el);

        return () => ctx.revert();
    }, [immediate, delay, stagger]);

    return (
        <Tag id={id} ref={containerRef} className={className}>
            {words.map((word, idx) => {
                const isAccent =
                    accentWord &&
                    word.replace(/[.,!?]/g, '').toLowerCase() ===
                        accentWord.replace(/[.,!?]/g, '').toLowerCase();
                return (
                    <span
                        key={`${word}-${idx}`}
                        className="inline-block overflow-hidden align-bottom pb-[0.06em]"
                    >
                        <span
                            data-word-inner
                            className={cn('inline-block will-change-transform', isAccent && accentClassName)}
                        >
                            {word}
                        </span>
                        {idx < words.length - 1 ? '\u00A0' : null}
                    </span>
                );
            })}
        </Tag>
    );
}
