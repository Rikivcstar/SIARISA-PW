import { motion } from 'framer-motion';

/**
 * Hero / Section Illustration: Sekolah -> Dunia Kerja (SIARISA)
 */
export function SchoolToWorkIllustration() {
    return (
        <div className="relative flex h-full w-full min-h-[320px] items-center justify-center overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#10233c] via-[#142c47] to-[#1a3f63] p-6 text-white">
            {/* Ambient Glow */}
            <motion.div
                className="pointer-events-none absolute -right-12 -top-12 size-56 rounded-full bg-[#d2f442]/15 blur-3xl"
                animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.85, 0.5] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
                className="pointer-events-none absolute -bottom-12 -left-12 size-56 rounded-full bg-sky-400/15 blur-3xl"
                animate={{ scale: [1.1, 0.95, 1.1], opacity: [0.4, 0.75, 0.4] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            />

            <svg viewBox="0 0 460 320" className="relative z-10 h-full w-full max-w-[440px]" fill="none">
                {/* Grid backdrop */}
                <defs>
                    <pattern id="siarisa-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                        <path d="M 24 0 L 0 0 0 24" stroke="white" strokeOpacity="0.06" strokeWidth="1" />
                    </pattern>
                </defs>
                <rect width="460" height="320" rx="20" fill="url(#siarisa-grid)" />

                {/* Animated connection arc: Sekolah -> Industri */}
                <motion.path
                    d="M 118 162 C 180 86, 280 86, 342 162"
                    stroke="#d2f442"
                    strokeWidth="2.5"
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0.4 }}
                    animate={{ pathLength: [0, 1], opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                />

                {/* Moving data packet along arc */}
                <motion.circle
                    r="5"
                    fill="#d2f442"
                    animate={{
                        cx: [118, 175, 230, 285, 342],
                        cy: [162, 112, 102, 112, 162],
                    }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                />

                {/* Left Card: Sekolah */}
                <motion.g
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                >
                    <rect x="34" y="138" width="132" height="106" rx="16" fill="#181A20" stroke="white" strokeOpacity="0.16" />
                    <rect x="48" y="152" width="38" height="38" rx="10" fill="#d2f442" fillOpacity="0.18" />
                    <path d="M67 160 L81 168 L67 176 L53 168 Z" fill="#d2f442" />
                    <path d="M58 172 V180 C58 182 76 182 76 180 V172" stroke="#d2f442" strokeWidth="2" />
                    <rect x="48" y="200" width="90" height="8" rx="4" fill="white" fillOpacity="0.85" />
                    <rect x="48" y="214" width="64" height="6" rx="3" fill="white" fillOpacity="0.4" />
                    <rect x="48" y="226" width="48" height="6" rx="3" fill="#d2f442" fillOpacity="0.8" />
                </motion.g>

                {/* Center Floating Hub Badge */}
                <motion.g
                    animate={{ y: [0, -7, 0] }}
                    transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                >
                    <rect x="176" y="42" width="108" height="44" rx="22" fill="#d2f442" />
                    <text x="230" y="69" textAnchor="middle" fill="#181A20" fontSize="13" fontWeight="800" fontFamily="sans-serif">
                        SIARISA®
                    </text>
                </motion.g>

                {/* Right Card: Industri / DUDI */}
                <motion.g
                    animate={{ y: [0, 5, 0] }}
                    transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                >
                    <rect x="294" y="138" width="132" height="106" rx="16" fill="#181A20" stroke="white" strokeOpacity="0.16" />
                    <rect x="308" y="152" width="38" height="38" rx="10" fill="#38bdf8" fillOpacity="0.18" />
                    <rect x="317" y="162" width="20" height="18" rx="3" stroke="#38bdf8" strokeWidth="2" />
                    <path d="M323 162 V158 H331 V162" stroke="#38bdf8" strokeWidth="2" />
                    <rect x="308" y="200" width="96" height="8" rx="4" fill="white" fillOpacity="0.85" />
                    <rect x="308" y="214" width="72" height="6" rx="3" fill="white" fillOpacity="0.4" />
                    <rect x="308" y="226" width="54" height="6" rx="3" fill="#38bdf8" fillOpacity="0.85" />
                </motion.g>

                {/* Bottom Status Bar */}
                <motion.g
                    initial={{ opacity: 0.85 }}
                    animate={{ opacity: [0.85, 1, 0.85] }}
                    transition={{ duration: 2.5, repeat: Infinity }}
                >
                    <rect x="95" y="268" width="270" height="30" rx="15" fill="white" fillOpacity="0.08" stroke="white" strokeOpacity="0.14" />
                    <circle cx="117" cy="283" r="5" fill="#d2f442" />
                    <text x="132" y="287" fill="white" fillOpacity="0.9" fontSize="11" fontWeight="600" fontFamily="sans-serif">
                        PPDB Terintegrasi &bull; Jurnal &bull; Sertifikat PKL
                    </text>
                </motion.g>
            </svg>
        </div>
    );
}

/**
 * Langkah 01: Buat Akun Calon Siswa
 */
export function StepAccountIllustration() {
    return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#0f1f33] via-[#142c47] to-[#1e4368] p-6">
            <motion.div
                className="pointer-events-none absolute right-6 top-6 size-40 rounded-full bg-[#d2f442]/15 blur-2xl"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            />
            <svg viewBox="0 0 360 220" className="h-full w-full max-w-[340px]" fill="none">
                <motion.g
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                >
                    <rect x="52" y="24" width="256" height="162" rx="18" fill="#181A20" stroke="white" strokeOpacity="0.16" />
                    <circle cx="72" cy="44" r="4" fill="#FF6B4A" />
                    <circle cx="85" cy="44" r="4" fill="#F59E0B" />
                    <circle cx="98" cy="44" r="4" fill="#d2f442" />

                    {/* Avatar */}
                    <circle cx="104" cy="96" r="24" fill="#d2f442" fillOpacity="0.18" stroke="#d2f442" strokeWidth="2" />
                    <circle cx="104" cy="90" r="8" fill="#d2f442" />
                    <path d="M89 112 C89 103 119 103 119 112" stroke="#d2f442" strokeWidth="2.5" strokeLinecap="round" />

                    {/* Input lines */}
                    <rect x="144" y="76" width="136" height="14" rx="7" fill="white" fillOpacity="0.1" />
                    <motion.rect
                        x="150"
                        y="81"
                        height="4"
                        rx="2"
                        fill="#d2f442"
                        animate={{ width: [24, 96, 24] }}
                        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    <rect x="144" y="98" width="136" height="14" rx="7" fill="white" fillOpacity="0.1" />
                    <rect x="150" y="103" width="76" height="4" rx="2" fill="white" fillOpacity="0.5" />

                    {/* CTA button */}
                    <motion.rect
                        x="144"
                        y="124"
                        width="104"
                        height="26"
                        rx="13"
                        fill="#d2f442"
                        animate={{ opacity: [0.85, 1, 0.85] }}
                        transition={{ duration: 2, repeat: Infinity }}
                    />
                    <text x="196" y="141" textAnchor="middle" fill="#181A20" fontSize="10" fontWeight="800" fontFamily="sans-serif">
                        DAFTAR AKUN
                    </text>
                </motion.g>

                {/* Verified floating badge */}
                <motion.g
                    animate={{ y: [0, 6, 0], x: [0, -3, 0] }}
                    transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                >
                    <circle cx="294" cy="54" r="18" fill="#d2f442" />
                    <path d="M286 54 L291 59 L302 48" stroke="#181A20" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </motion.g>
            </svg>
        </div>
    );
}

/**
 * Langkah 02: Lengkapi Biodata
 */
export function StepBiodataIllustration() {
    return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#142238] via-[#1c3554] to-[#244a73] p-6">
            <svg viewBox="0 0 280 200" className="h-full w-full max-w-[260px]" fill="none">
                <motion.g
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
                >
                    <rect x="34" y="18" width="212" height="162" rx="16" fill="#181A20" stroke="white" strokeOpacity="0.16" />
                    <rect x="52" y="36" width="90" height="8" rx="4" fill="#d2f442" />
                    <rect x="52" y="54" width="176" height="16" rx="6" fill="white" fillOpacity="0.08" />
                    <rect x="52" y="78" width="176" height="16" rx="6" fill="white" fillOpacity="0.08" />

                    {/* Major pills */}
                    <rect x="52" y="106" width="52" height="22" rx="8" fill="#d2f442" />
                    <text x="78" y="121" textAnchor="middle" fill="#181A20" fontSize="9" fontWeight="800" fontFamily="sans-serif">DKV</text>
                    <rect x="112" y="106" width="54" height="22" rx="8" fill="white" fillOpacity="0.12" />
                    <text x="139" y="121" textAnchor="middle" fill="white" fontSize="9" fontWeight="700" fontFamily="sans-serif">MPLB</text>
                    <rect x="174" y="106" width="52" height="22" rx="8" fill="white" fillOpacity="0.12" />
                    <text x="200" y="121" textAnchor="middle" fill="white" fontSize="9" fontWeight="700" fontFamily="sans-serif">LPS</text>

                    {/* Animated progress bar */}
                    <rect x="52" y="144" width="176" height="8" rx="4" fill="white" fillOpacity="0.1" />
                    <motion.rect
                        x="52"
                        y="144"
                        height="8"
                        rx="4"
                        fill="#38bdf8"
                        animate={{ width: [48, 176, 48] }}
                        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                    />
                </motion.g>
            </svg>
        </div>
    );
}

/**
 * Langkah 03: Unggah Dokumen Persyaratan
 */
export function StepDocumentsIllustration() {
    return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#13292a] via-[#193b3c] to-[#1f4d4a] p-6">
            <svg viewBox="0 0 280 200" className="h-full w-full max-w-[260px]" fill="none">
                {/* Upload Cloud / Box */}
                <rect x="44" y="22" width="192" height="62" rx="14" fill="#181A20" stroke="#d2f442" strokeOpacity="0.45" strokeDasharray="5 5" />
                <motion.g
                    animate={{ y: [2, -4, 2] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                >
                    <path d="M140 66 V40 M130 50 L140 39 L150 50" stroke="#d2f442" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </motion.g>

                {/* Floating Document Badges */}
                {[
                    { x: 40, label: 'KK', delay: 0 },
                    { x: 112, label: 'AKTA', delay: 0.4 },
                    { x: 184, label: 'SKL', delay: 0.8 },
                ].map((doc) => (
                    <motion.g
                        key={doc.label}
                        animate={{ y: [0, -6, 0] }}
                        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: doc.delay }}
                    >
                        <rect x={doc.x} y="106" width="56" height="68" rx="12" fill="#181A20" stroke="white" strokeOpacity="0.18" />
                        <rect x={doc.x + 10} y="120" width="36" height="6" rx="3" fill="white" fillOpacity="0.35" />
                        <rect x={doc.x + 10} y="132" width="24" height="5" rx="2.5" fill="white" fillOpacity="0.2" />
                        <circle cx={doc.x + 42} cy="158" r="8" fill="#d2f442" />
                        <path d={`M${doc.x + 38} 158 L${doc.x + 41} 161 L${doc.x + 46} 155`} stroke="#181A20" strokeWidth="2" strokeLinecap="round" />
                        <text x={doc.x + 22} y="162" textAnchor="middle" fill="#d2f442" fontSize="8" fontWeight="800" fontFamily="sans-serif">
                            {doc.label}
                        </text>
                    </motion.g>
                ))}
            </svg>
        </div>
    );
}

/**
 * Langkah 04: Kirim dan Pantau Pendaftaran
 */
export function StepTrackIllustration() {
    return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#181A20] via-[#1d2738] to-[#142c47] p-6">
            <svg viewBox="0 0 360 180" className="h-full w-full max-w-[340px]" fill="none">
                <rect x="30" y="28" width="300" height="122" rx="18" fill="#12151C" stroke="white" strokeOpacity="0.15" />

                {/* Connecting line */}
                <line x1="80" y1="78" x2="280" y2="78" stroke="white" strokeOpacity="0.16" strokeWidth="3" />
                <motion.line
                    x1="80"
                    y1="78"
                    x2="280"
                    y2="78"
                    stroke="#d2f442"
                    strokeWidth="3"
                    strokeLinecap="round"
                    animate={{ pathLength: [0.2, 1, 0.2] }}
                    transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                />

                {/* 3 Timeline Nodes */}
                {[
                    { cx: 80, label: 'Submit', color: '#d2f442' },
                    { cx: 180, label: 'Verifikasi', color: '#38bdf8' },
                    { cx: 280, label: 'Diterima', color: '#d2f442' },
                ].map((node, i) => (
                    <g key={node.label}>
                        <motion.circle
                            cx={node.cx}
                            cy="78"
                            r="14"
                            fill="#181A20"
                            stroke={node.color}
                            strokeWidth="3"
                            animate={{ scale: [1, 1.12, 1] }}
                            transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.45 }}
                        />
                        <circle cx={node.cx} cy="78" r="5" fill={node.color} />
                        <text x={node.cx} y="112" textAnchor="middle" fill="white" fillOpacity="0.9" fontSize="11" fontWeight="700" fontFamily="sans-serif">
                            {node.label}
                        </text>
                    </g>
                ))}
            </svg>
        </div>
    );
}
