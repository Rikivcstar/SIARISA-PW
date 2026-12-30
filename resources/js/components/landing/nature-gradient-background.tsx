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
            {/* Base clean gray-to-white gradient (matching login page theme) */}
            <div
                className={`absolute inset-0 ${
                    isMirrored
                        ? 'bg-[linear-gradient(155deg,#ffffff_0%,#f7f7f8_38%,#efefef_72%,#fafafa_100%)]'
                        : 'bg-[linear-gradient(125deg,#ffffff_0%,#f2f2f3_36%,#f8f8f9_68%,#ffffff_100%)]'
                }`}
            />

            {/* Soft neutral radial depth glows */}
            <div
                className={`absolute -top-28 size-[520px] rounded-full bg-[radial-gradient(circle,rgba(203,213,225,0.28)_0%,rgba(203,213,225,0)_68%)] blur-2xl ${
                    isMirrored ? '-left-24' : '-right-24'
                }`}
            />
            <div
                className={`absolute -bottom-32 size-[560px] rounded-full bg-[radial-gradient(circle,rgba(148,163,184,0.16)_0%,rgba(148,163,184,0)_70%)] blur-2xl ${
                    isMirrored ? '-right-20' : '-left-20'
                }`}
            />

            {/* Subtle organic contours & botanical silhouettes in neutral gray/white */}
            <svg
                className={`absolute inset-0 h-full w-full ${isMirrored ? '-scale-x-100' : ''}`}
                viewBox="0 0 1440 800"
                preserveAspectRatio="xMidYMid slice"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <defs>
                    <linearGradient id="ng-hill-back" x1="0" y1="520" x2="1440" y2="800" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#d4d4d8" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#a1a1aa" stopOpacity="0.1" />
                    </linearGradient>
                    <linearGradient id="ng-hill-front" x1="0" y1="600" x2="1440" y2="800" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#e4e4e7" stopOpacity="0.32" />
                        <stop offset="55%" stopColor="#d4d4d8" stopOpacity="0.18" />
                        <stop offset="100%" stopColor="#f4f4f5" stopOpacity="0.12" />
                    </linearGradient>
                    <linearGradient id="ng-leaf-soft" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#d4d4d8" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="#a1a1aa" stopOpacity="0.14" />
                    </linearGradient>
                    <linearGradient id="ng-leaf-light" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#e4e4e7" stopOpacity="0.5" />
                        <stop offset="100%" stopColor="#b4b4bc" stopOpacity="0.16" />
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
                    stroke="#a1a1aa"
                    strokeOpacity="0.22"
                    strokeWidth="1.5"
                />
                <path
                    d="M-20 225C270 160 490 290 790 215C1080 145 1250 195 1460 150"
                    stroke="#d4d4d8"
                    strokeOpacity="0.3"
                    strokeWidth="1"
                />

                {/* Top-right botanical branch & leaves */}
                <g transform="translate(1210, -25) rotate(12)">
                    <path
                        d="M190 0C140 70 95 145 45 230"
                        stroke="#a1a1aa"
                        strokeOpacity="0.28"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                    />
                    <path
                        d="M132 76C88 55 44 68 18 106C62 118 106 108 132 76Z"
                        fill="url(#ng-leaf-soft)"
                    />
                    <path
                        d="M132 76C90 88 56 96 18 106"
                        stroke="#71717a"
                        strokeOpacity="0.18"
                        strokeWidth="1"
                    />
                    <path
                        d="M95 140C142 128 178 148 192 188C148 192 110 175 95 140Z"
                        fill="url(#ng-leaf-light)"
                    />
                    <path
                        d="M95 140C132 156 160 170 192 188"
                        stroke="#71717a"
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
                        stroke="#a1a1aa"
                        strokeOpacity="0.25"
                        strokeWidth="2"
                        strokeLinecap="round"
                    />
                    <path
                        d="M52 136C38 86 58 44 96 22C102 68 86 112 52 136Z"
                        fill="url(#ng-leaf-light)"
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

                {/* Floating small leaves & subtle dots */}
                <path
                    d="M320 115C338 98 362 100 374 118C354 130 332 128 320 115Z"
                    fill="#a1a1aa"
                    fillOpacity="0.2"
                />
                <path
                    d="M1070 430C1086 414 1110 416 1120 434C1102 446 1082 444 1070 430Z"
                    fill="#a1a1aa"
                    fillOpacity="0.18"
                />
                <circle cx="240" cy="310" r="5" fill="#cbd5e1" fillOpacity="0.4" />
                <circle cx="1170" cy="270" r="4" fill="#94a3b8" fillOpacity="0.26" />
                <circle cx="940" cy="120" r="3.5" fill="#cbd5e1" fillOpacity="0.35" />
                <circle cx="480" cy="540" r="4" fill="#a1a1aa" fillOpacity="0.25" />
            </svg>
        </div>
    );
}
