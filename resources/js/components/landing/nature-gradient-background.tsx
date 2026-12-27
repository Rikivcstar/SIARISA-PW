import type { HTMLAttributes } from 'react';

interface NatureGradientBackgroundProps extends HTMLAttributes<HTMLDivElement> {
    variant?: 'default' | 'mirrored';
}

export default function NatureGradientBackground({
    variant = 'default',
    className = '',
    ...props
}: NatureGradientBackgroundProps) {
    const isMirrored = variant === 'mirrored';

    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-0 h-full w-full overflow-hidden select-none ${className}`}
            {...props}
        >
            {/* Base soft sage-to-white green gradient */}
            <div
                className={`absolute inset-0 ${
                    isMirrored
                        ? 'bg-[linear-gradient(155deg,#f8fbf3_0%,#edf6e4_38%,#e2f1d7_70%,#f4faee_100%)]'
                        : 'bg-[linear-gradient(125deg,#f7fbf2_0%,#e8f4df_36%,#eef7e6_68%,#f9fcf5_100%)]'
                }`}
            />

            {/* Soft radial sunlight & foliage glows */}
            <div
                className={`absolute -top-28 size-[520px] rounded-full bg-[radial-gradient(circle,rgba(169,200,46,0.22)_0%,rgba(169,200,46,0)_68%)] blur-2xl ${
                    isMirrored ? '-left-24' : '-right-24'
                }`}
            />
            <div
                className={`absolute -bottom-32 size-[560px] rounded-full bg-[radial-gradient(circle,rgba(22,101,52,0.14)_0%,rgba(22,101,52,0)_70%)] blur-2xl ${
                    isMirrored ? '-right-20' : '-left-20'
                }`}
            />

            {/* Organic rolling hills & botanical leaf SVG silhouettes */}
            <svg
                className={`absolute inset-0 h-full w-full ${isMirrored ? '-scale-x-100' : ''}`}
                viewBox="0 0 1440 800"
                preserveAspectRatio="xMidYMid slice"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <defs>
                    <linearGradient id="ng-hill-back" x1="0" y1="520" x2="1440" y2="800" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#86b974" stopOpacity="0.16" />
                        <stop offset="100%" stopColor="#2f6e3e" stopOpacity="0.08" />
                    </linearGradient>
                    <linearGradient id="ng-hill-front" x1="0" y1="600" x2="1440" y2="800" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#4d8b55" stopOpacity="0.14" />
                        <stop offset="55%" stopColor="#a9c82e" stopOpacity="0.12" />
                        <stop offset="100%" stopColor="#1e5631" stopOpacity="0.1" />
                    </linearGradient>
                    <linearGradient id="ng-leaf-soft" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#7cb342" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#1b5e20" stopOpacity="0.12" />
                    </linearGradient>
                    <linearGradient id="ng-leaf-lime" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#d2f442" stopOpacity="0.34" />
                        <stop offset="100%" stopColor="#558b2f" stopOpacity="0.12" />
                    </linearGradient>
                </defs>

                {/* Gentle rolling terrain curves at the bottom */}
                <path
                    d="M0 610C220 550 430 680 710 615C980 552 1210 510 1440 575V800H0V610Z"
                    fill="url(#ng-hill-back)"
                />
                <path
                    d="M0 675C290 615 520 735 820 670C1090 612 1290 635 1440 600V800H0V675Z"
                    fill="url(#ng-hill-front)"
                />

                {/* Soft contour breeze lines */}
                <path
                    d="M-20 190C240 120 460 250 760 175C1050 105 1230 160 1460 110"
                    stroke="#4d8b55"
                    strokeOpacity="0.14"
                    strokeWidth="1.5"
                />
                <path
                    d="M-20 225C270 160 490 290 790 215C1080 145 1250 195 1460 150"
                    stroke="#86b974"
                    strokeOpacity="0.14"
                    strokeWidth="1"
                />

                {/* Top-right botanical branch & leaves */}
                <g transform="translate(1210, -25) rotate(12)">
                    <path
                        d="M190 0C140 70 95 145 45 230"
                        stroke="#2e6f40"
                        strokeOpacity="0.22"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                    />
                    <path
                        d="M132 76C88 55 44 68 18 106C62 118 106 108 132 76Z"
                        fill="url(#ng-leaf-soft)"
                    />
                    <path
                        d="M132 76C90 88 56 96 18 106"
                        stroke="#1b5e20"
                        strokeOpacity="0.18"
                        strokeWidth="1"
                    />
                    <path
                        d="M95 140C142 128 178 148 192 188C148 192 110 175 95 140Z"
                        fill="url(#ng-leaf-lime)"
                    />
                    <path
                        d="M95 140C132 156 160 170 192 188"
                        stroke="#33691e"
                        strokeOpacity="0.16"
                        strokeWidth="1"
                    />
                    <path
                        d="M62 192C24 180 -6 196 -20 228C16 236 48 222 62 192Z"
                        fill="url(#ng-leaf-soft)"
                    />
                </g>

                {/* Bottom-left delicate foliage cluster */}
                <g transform="translate(-15, 560) rotate(-8)">
                    <path
                        d="M10 190C55 125 100 72 155 18"
                        stroke="#2e6f40"
                        strokeOpacity="0.2"
                        strokeWidth="2"
                        strokeLinecap="round"
                    />
                    <path
                        d="M52 136C38 86 58 44 96 22C102 68 86 112 52 136Z"
                        fill="url(#ng-leaf-lime)"
                    />
                    <path
                        d="M92 92C142 82 182 98 202 134C158 144 116 128 92 92Z"
                        fill="url(#ng-leaf-soft)"
                    />
                    <path
                        d="M36 158C-8 148 -36 162 -48 192C-10 202 22 188 36 158Z"
                        fill="url(#ng-leaf-soft)"
                    />
                </g>

                {/* Floating small leaves & morning dewdrops */}
                <path
                    d="M320 115C338 98 362 100 374 118C354 130 332 128 320 115Z"
                    fill="#7cb342"
                    fillOpacity="0.18"
                />
                <path
                    d="M1070 430C1086 414 1110 416 1120 434C1102 446 1082 444 1070 430Z"
                    fill="#4d8b55"
                    fillOpacity="0.16"
                />
                <circle cx="240" cy="310" r="5" fill="#a9c82e" fillOpacity="0.28" />
                <circle cx="1170" cy="270" r="4" fill="#4d8b55" fillOpacity="0.22" />
                <circle cx="940" cy="120" r="3.5" fill="#7cb342" fillOpacity="0.25" />
                <circle cx="480" cy="540" r="4" fill="#a9c82e" fillOpacity="0.24" />
            </svg>
        </div>
    );
}
