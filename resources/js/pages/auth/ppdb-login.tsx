import { Form, Head, Link } from '@inertiajs/react';
import {
    faArrowLeft,
    faGraduationCap,
    faUserPlus,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import GeometricBackground from '@/components/geometric-background';
import InputError from '@/components/input-error';
import { SchoolToWorkIllustration } from '@/components/landing/ppdb-illustrations';
import { Checkbox } from '@/components/ui/checkbox';
import { Spinner } from '@/components/ui/spinner';
import { login, register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
    activeWave?: { id: number; name: string } | null;
};

export default function PpdbLogin({ status, canResetPassword, activeWave }: Props) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="relative flex h-screen min-h-screen w-full flex-col justify-between overflow-hidden bg-white text-slate-800 font-sans selection:bg-[#d2f442] selection:text-[#181A20]">
            <Head title="Login Portal PPDB - SIARISA" />

            <GeometricBackground />

            {/* Top Navigation Bar */}
            <header className="relative z-10 flex w-full items-center justify-between px-6 py-4 sm:px-10 lg:px-16 backdrop-blur-xs shrink-0">
                <Link href="/" className="flex items-center gap-3">
                    <img
                        src="/images/logo-ar-risalah.png"
                        alt="Logo SIARISA"
                        className="size-11 sm:size-12 object-contain"
                    />
                    <div>
                        <span className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
                            SIARISA <span className="text-sm font-bold text-[#174b70]">PPDB</span>
                        </span>
                        <p className="text-[11px] sm:text-xs text-slate-500">
                            Portal Penerimaan Peserta Didik Baru Online
                        </p>
                    </div>
                </Link>

                <Link
                    href="/"
                    className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/80 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
                >
                    <FontAwesomeIcon icon={faArrowLeft} className="size-3" />
                    <span>Beranda</span>
                </Link>
            </header>

            {/* Main Content */}
            <main className="relative z-10 flex flex-1 items-center justify-center px-6 sm:px-10 lg:px-16 overflow-y-auto">
                <div className="flex w-full max-w-6xl items-center justify-between gap-8 lg:gap-16 py-6">
                    {/* Left Column: Animated Illustration */}
                    <div className="hidden flex-1 items-center justify-center lg:flex select-none">
                        <div className="w-full max-w-[480px] shadow-xl rounded-[1.75rem]">
                            <SchoolToWorkIllustration />
                        </div>
                    </div>

                    {/* Right Column: PPDB Login Form */}
                    <div className="w-full max-w-[420px] shrink-0 mx-auto lg:mx-0">
                        <div>
                            <div className="inline-flex items-center gap-2 rounded-full bg-[#d2f442]/35 border border-[#a9c82e]/50 px-3 py-1 text-xs font-bold text-[#181A20] mb-3">
                                <FontAwesomeIcon icon={faGraduationCap} className="size-3.5" />
                                <span>{activeWave ? activeWave.name : 'Portal Calon Siswa PPDB'}</span>
                            </div>

                            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
                                Masuk Portal PPDB
                            </h1>
                            <p className="mt-1 text-sm text-slate-600">
                                Masuk menggunakan akun calon siswa untuk melengkapi biodata, mengunggah berkas, dan memantau hasil seleksi.
                            </p>
                        </div>

                        {status && (
                            <div className="mt-4 rounded-lg bg-emerald-50 p-3 text-center text-xs font-semibold text-emerald-700 border border-emerald-200">
                                {status}
                            </div>
                        )}

                        <Form
                            {...store.form()}
                            resetOnSuccess={['password']}
                            className="mt-6 flex flex-col gap-4"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <input type="hidden" name="portal" value="ppdb" />

                                    <div className="space-y-1">
                                        <label htmlFor="email" className="text-xs font-medium text-slate-700">
                                            Email Pendaftaran
                                        </label>
                                        <input
                                            id="email"
                                            type="email"
                                            name="email"
                                            required
                                            autoFocus
                                            tabIndex={1}
                                            autoComplete="email"
                                            placeholder="nama@email.com"
                                            className="w-full rounded-lg border border-slate-300 bg-white/90 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#174b70] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#174b70]/20 transition-all shadow-xs"
                                        />
                                        <InputError message={errors.email} className="mt-1 text-xs text-rose-600" />
                                    </div>

                                    <div className="space-y-1">
                                        <label htmlFor="password" className="text-xs font-medium text-slate-700">
                                            Password
                                        </label>
                                        <div className="relative">
                                            <input
                                                id="password"
                                                type={showPassword ? 'text' : 'password'}
                                                name="password"
                                                required
                                                tabIndex={2}
                                                autoComplete="current-password"
                                                placeholder="Masukkan password"
                                                className="w-full rounded-lg border border-slate-300 bg-white/90 px-3.5 py-2.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#174b70] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#174b70]/20 transition-all shadow-xs"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                                                tabIndex={-1}
                                            >
                                                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                            </button>
                                        </div>
                                        <InputError message={errors.password} className="mt-1 text-xs text-rose-600" />
                                    </div>

                                    <div className="flex items-center justify-between pt-0.5">
                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                id="remember"
                                                name="remember"
                                                tabIndex={3}
                                                className="border-slate-300 data-[state=checked]:bg-[#181A20] data-[state=checked]:border-[#181A20]"
                                            />
                                            <label htmlFor="remember" className="text-xs text-slate-600 cursor-pointer select-none">
                                                Ingat saya
                                            </label>
                                        </div>

                                        {canResetPassword && (
                                            <Link href={request()} className="text-xs font-medium text-[#174b70] hover:underline" tabIndex={5}>
                                                Lupa password?
                                            </Link>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        tabIndex={4}
                                        className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-[#181A20] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-black focus:outline-none disabled:opacity-50 transition-all cursor-pointer"
                                    >
                                        {processing && <Spinner className="size-4 text-[#d2f442]" />}
                                        <span>Masuk ke Portal PPDB</span>
                                    </button>
                                </>
                            )}
                        </Form>

                        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs text-slate-600 space-y-2">
                            <div className="flex items-center justify-between">
                                <span>Belum punya akun calon siswa?</span>
                                <Link href={register()} className="inline-flex items-center gap-1 font-bold text-[#174b70] hover:underline">
                                    <FontAwesomeIcon icon={faUserPlus} className="size-3" />
                                    <span>Daftar PPDB</span>
                                </Link>
                            </div>
                            <div className="border-t border-slate-200 pt-2 flex items-center justify-between">
                                <span>Siswa PKL, Guru, atau DUDI?</span>
                                <Link href={login()} className="font-bold text-slate-800 hover:underline">
                                    Login Portal PKL &rarr;
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="relative z-10 w-full px-6 py-3 text-center text-[11px] text-slate-500">
                &copy; {new Date().getFullYear()} SIARISA &mdash; SMK Islam Terpadu Ar-Risalah Cariu
            </footer>
        </div>
    );
}

PpdbLogin.layout = (page: React.ReactNode) => page;
