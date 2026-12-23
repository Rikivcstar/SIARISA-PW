import React from 'react';

interface PanelBannerProps {
    children: React.ReactNode;
}

export function PanelBanner({ children }: PanelBannerProps) {
    return (
        <div className="relative overflow-hidden rounded-3xl bg-[#0b3b20] text-white p-6 md:p-8 shadow-sm border border-emerald-950/60">
            <img
                src="/images/panel-banner.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right select-none"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#051d10]/90 via-[#072917]/75 to-[#072917]/20"
            />
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-0 sm:pr-28">
                {children}
            </div>
        </div>
    );
}
