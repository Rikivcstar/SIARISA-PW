import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { TextReveal } from '@/components/animations/TextReveal';
import { cn } from '@/lib/utils';

export interface FeatureStep {
    step: string;
    title?: string;
    content: string;
    image: string;
}

export interface FeatureStepsProps {
    id?: string;
    features: FeatureStep[];
    className?: string;
    title?: string;
    subtitle?: string;
    autoPlayInterval?: number;
    imageHeight?: string;
}

export function FeatureSteps({
    id,
    features,
    className,
    title = 'How to get Started',
    subtitle,
    autoPlayInterval = 4000,
    imageHeight = 'h-[260px] md:h-[340px] lg:h-[420px]',
}: FeatureStepsProps) {
    const [currentFeature, setCurrentFeature] = useState(0);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        if (features.length === 0) return;

        const timer = setInterval(() => {
            if (progress < 100) {
                setProgress((prev) => prev + 100 / (autoPlayInterval / 100));
            } else {
                setCurrentFeature((prev) => (prev + 1) % features.length);
                setProgress(0);
            }
        }, 100);

        return () => clearInterval(timer);
    }, [progress, features.length, autoPlayInterval]);

    const handleSelectStep = (index: number) => {
        setCurrentFeature(index);
        setProgress(0);
    };

    return (
        <section id={id} className={cn('mx-auto w-full max-w-7xl scroll-mt-24 px-5 py-12 sm:px-8 lg:py-16', className)}>
            <div className="w-full">
                <div className="mx-auto mb-10 max-w-2xl text-center">
                    <TextReveal
                        as="h2"
                        text={title}
                        className="landing-display text-3xl leading-[1.02] font-bold tracking-[-0.03em] text-[#171a20] md:text-4xl lg:text-5xl"
                    />
                    {subtitle && (
                        <p className="mt-3 text-sm leading-7 text-[#696d72] sm:text-base">
                            {subtitle}
                        </p>
                    )}
                </div>

                <div className="flex flex-col gap-8 md:grid md:grid-cols-2 md:items-center md:gap-12">
                    <div className="relative order-2 space-y-6 md:order-1">
                        {/* Vertical connecting timeline line animated on scroll by GSAP */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute top-5 bottom-5 left-[17px] w-[2px] rounded-full bg-[#174B43]/12 md:left-[19px]"
                        >
                            <div
                                data-pkl-line-fill
                                className="h-full w-full rounded-full bg-gradient-to-b from-[#389B57] via-[#76C96B] to-[#B5E853]"
                            />
                        </div>

                        {features.map((feature, index) => (
                            <div key={feature.step} data-pkl-step className="relative">
                                <motion.button
                                    type="button"
                                    onClick={() => handleSelectStep(index)}
                                    className="group flex w-full cursor-pointer items-start gap-5 text-left md:gap-6"
                                    initial={{ opacity: 0.4 }}
                                    animate={{ opacity: index === currentFeature ? 1 : 0.72 }}
                                    transition={{ duration: 0.4 }}
                                >
                                    <motion.div
                                        className={cn(
                                            'relative z-10 mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full border-2 transition-transform duration-300 group-hover:scale-105 md:size-10',
                                            index === currentFeature
                                                ? 'scale-110 border-[#174B43] bg-[#174B43] text-[#B5E853] shadow-md'
                                                : index < currentFeature
                                                    ? 'border-[#389B57] bg-[#E8F8EC] text-[#174B43]'
                                                    : 'border-black/15 bg-white text-[#696d72]',
                                        )}
                                    >
                                        {index <= currentFeature ? (
                                            <Check className="size-4 stroke-[3]" />
                                        ) : (
                                            <span className="text-sm font-bold">{index + 1}</span>
                                        )}
                                    </motion.div>

                                    <div className="flex-1 rounded-2xl p-2 -mt-1.5 transition-colors duration-200 group-hover:bg-white/60">
                                        <span className="landing-mono text-[11px] font-semibold tracking-[0.14em] text-[#389B57] uppercase">
                                            {feature.step}
                                        </span>
                                        <h3 className="mt-0.5 text-lg font-bold text-[#171a20] md:text-xl">
                                            {feature.title || feature.step}
                                        </h3>
                                        <p className="mt-1 text-sm leading-relaxed text-[#696d72]">
                                            {feature.content}
                                        </p>
                                    </div>
                                </motion.button>
                            </div>
                        ))}
                    </div>

                    <div
                        data-pkl-media
                        className={cn(
                            'order-1 relative overflow-hidden rounded-3xl border border-black/[0.06] bg-white shadow-sm md:order-2',
                            imageHeight,
                        )}
                    >
                        <AnimatePresence mode="wait">
                            {features.map(
                                (feature, index) =>
                                    index === currentFeature && (
                                        <motion.div
                                            key={feature.step}
                                            className="absolute inset-0 overflow-hidden rounded-3xl"
                                            initial={{ y: 60, opacity: 0 }}
                                            animate={{ y: 0, opacity: 1 }}
                                            exit={{ y: -60, opacity: 0 }}
                                            transition={{ duration: 0.45, ease: 'easeInOut' }}
                                        >
                                            <img
                                                src={feature.image}
                                                alt={feature.title || feature.step}
                                                className="h-full w-full object-cover"
                                            />
                                            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#171a20]/65 via-[#171a20]/15 to-transparent" />
                                            <div className="absolute inset-x-5 bottom-5 flex items-center justify-between text-white">
                                                <div>
                                                    <p className="text-[11px] font-bold tracking-[0.14em] text-[#d2f442] uppercase">
                                                        {feature.step}
                                                    </p>
                                                    <p className="text-base font-bold">
                                                        {feature.title}
                                                    </p>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ),
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </section>
    );
}
