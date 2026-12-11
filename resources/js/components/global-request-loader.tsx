/*
 * From Uiverse.io by ZacharyCrespin - https://uiverse.io/ZacharyCrespin/grumpy-stingray-26
 * MIT License, Copyright (c) ZacharyCrespin (Zachary Crespin)
 */

import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

export function GlobalRequestLoader() {
    const [visible, setVisible] = useState(false);
    const activeRequestsRef = useRef(0);
    const delayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        const handleStart = (event: { detail: { visit: { prefetch?: boolean } } }) => {
            if (event.detail.visit?.prefetch) {
                return;
            }

            activeRequestsRef.current += 1;

            if (delayTimerRef.current === null) {
                delayTimerRef.current = setTimeout(() => {
                    if (activeRequestsRef.current > 0) {
                        setVisible(true);
                    }
                    delayTimerRef.current = null;
                }, 150);
            }
        };

        const handleFinish = (event: { detail: { visit: { prefetch?: boolean } } }) => {
            if (event.detail.visit?.prefetch) {
                return;
            }

            activeRequestsRef.current = Math.max(0, activeRequestsRef.current - 1);

            if (activeRequestsRef.current === 0) {
                if (delayTimerRef.current !== null) {
                    clearTimeout(delayTimerRef.current);
                    delayTimerRef.current = null;
                }
                setVisible(false);
            }
        };

        const removeStart = router.on('start', handleStart);
        const removeFinish = router.on('finish', handleFinish);

        return () => {
            removeStart();
            removeFinish();
            if (delayTimerRef.current !== null) {
                clearTimeout(delayTimerRef.current);
            }
        };
    }, []);

    if (!visible) {
        return null;
    }

    return (
        <div
            role="status"
            aria-live="polite"
            aria-label="Memuat permintaan..."
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-[#181A20]/70 backdrop-blur-sm transition-opacity"
        >
            <div className="uiverse-stingray-loader">
                <div className="uiverse-stingray-square" />
                <div className="uiverse-stingray-square" />
                <div className="uiverse-stingray-square" />
                <div className="uiverse-stingray-square" />
                <div className="uiverse-stingray-square" />
                <div className="uiverse-stingray-square" />
                <div className="uiverse-stingray-square" />
            </div>
            <p className="text-xs font-semibold tracking-widest uppercase text-white/85">
                Memproses Permintaan...
            </p>
        </div>
    );
}
