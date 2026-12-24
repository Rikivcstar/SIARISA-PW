import { Form, Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    GraduationCap,
    Lock,
    Mail,
    ShieldCheck,
    Sparkles,
    User,
} from 'lucide-react';
import React from 'react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { store } from '@/routes/register';

type Props = {
    passwordRules: string;
};

const HIGHLIGHTS = [
    'Pendaftaran online cepat & tanpa antre di sekolah',
    'Unggah berkas persyaratan langsung dari HP atau laptop',
    'Pantau hasil seleksi & status daftar ulang secara real-time',
];

export default function Register({ passwordRules }: Props) {
    return (
        <div className="min-h-screen bg-white font-sans text-slate-900 selection:bg-[#d2f442] selection:text-[#181A20] lg:grid lg:grid-cols-[1.05fr_1fr]">
            <Head title="Daftar Akun PPDB - SIARISA" />

            {/* Left Showcase Panel (Desktop) */}
            <aside className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-[#0a1d14] p-10 text-white lg:flex xl:p-14">
                {/* Subtle radial & grid accents */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-[#d2f442]/15 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full bg-emerald-500/20 blur-3xl"
                />

                {/* Brand Header */}
                <div className="relative z-10 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3">
                        <img
                            src="/images/logo-ar-risalah.png"
                            alt="Logo SMK IT Ar-Risalah"
                            className="size-11 rounded-xl bg-white/10 p-1 object-contain backdrop-blur-xs"
                        />
                        <div>
                            <span className="block text-lg font-black tracking-tight text-white">
                                SIARISA <span className="text-[#d2f442]">PPDB</span>
                            </span>
                            <span className="block text-xs text-emerald-100/70">
                                SMK Islam Terpadu Ar-Risalah Cariu
                            </span>
                        </div>
                    </Link>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d2f442]/30 bg-[#d2f442]/10 px-3 py-1 text-[11px] font-bold text-[#d2f442]">
                        <Sparkles className="size-3" />
                        Portal Resmi
                    </span>
                </div>

                {/* Main Hero Copy */}
                <div className="relative z-10 my-auto max-w-lg py-10">
                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-100">
                        <GraduationCap className="size-4 text-[#d2f442]" />
                        <span>Penerimaan Peserta Didik Baru</span>
                    </div>

                    <h2 className="text-4xl leading-[1.1] font-extrabold tracking-[-0.03em] text-white xl:text-5xl">
                        Mulai langkah awal masa depan keahlianmu di sini.
                    </h2>
                    <p className="mt-4 text-sm leading-relaxed text-emerald-100/80 xl:text-base">
                        Buat satu akun calon siswa untuk melengkapi formulir, mengunggah dokumen persyaratan, dan memantau kelulusan hingga menjadi siswa aktif.
                    </p>

                    <ul className="mt-8 space-y-3.5">
                        {HIGHLIGHTS.map((item) => (
                            <li key={item} className="flex items-start gap-3 text-sm text-emerald-50/90">
                                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#d2f442]" />
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Bottom Trust Card */}
                <div className="relative z-10 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xs">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-[#d2f442]">
                                Terintegrasi Penuh
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-emerald-100/80">
                                Data pendaftaran PPDB Anda otomatis terhubung ke sistem akademik dan PKL sekolah saat dinyatakan diterima.
                            </p>
                        </div>
                        <ShieldCheck className="size-9 shrink-0 text-[#d2f442]/80" />
                    </div>
                </div>
            </aside>

            {/* Right Form Panel */}
            <main className="flex min-h-screen flex-col justify-between bg-white px-6 py-6 sm:px-10 sm:py-8 lg:px-14 xl:px-20">
                {/* Top Navigation */}
                <header className="flex items-center justify-between gap-4">
                    <Link href="/" className="flex items-center gap-2.5 lg:hidden">
                        <img
                            src="/images/logo-ar-risalah.png"
                            alt="Logo SIARISA"
                            className="size-9 object-contain"
                        />
                        <span className="text-base font-black tracking-tight text-slate-900">
                            SIARISA <span className="text-emerald-700">PPDB</span>
                        </span>
                    </Link>

                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
                    >
                        <ArrowLeft className="size-3.5" />
                        <span>Beranda</span>
                    </Link>

                    <div className="text-xs text-slate-500">
                        Sudah punya akun?{' '}
                        <Link href="/ppdb/login" className="font-bold text-emerald-700 hover:underline">
                            Masuk PPDB
                        </Link>
                    </div>
                </header>

                {/* Centered Form */}
                <div className="mx-auto my-auto w-full max-w-[430px] py-10">
                    <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <div className="mb-7">
                            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                                Buat Akun Calon Siswa
                            </h1>
                            <p className="mt-2 text-sm leading-relaxed text-slate-500">
                                Daftarkan diri Anda dengan email aktif untuk mengakses formulir PPDB online.
                            </p>
                        </div>

                        <Form
                            {...store.form()}
                            resetOnSuccess={['password', 'password_confirmation']}
                            disableWhileProcessing
                            className="space-y-4"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="space-y-1.5">
                                        <label htmlFor="name" className="block text-xs font-bold text-slate-700">
                                            Nama Lengkap <span className="text-rose-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <User className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
                                            <input
                                                id="name"
                                                type="text"
                                                required
                                                autoFocus
                                                tabIndex={1}
                                                autoComplete="name"
                                                name="name"
                                                placeholder="Nama lengkap sesuai ijazah / KK"
                                                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/50 pr-3.5 pl-10 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-600/10"
                                            />
                                        </div>
                                        <InputError message={errors.name} className="text-xs text-rose-600" />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label htmlFor="email" className="block text-xs font-bold text-slate-700">
                                            Alamat Email Aktif <span className="text-rose-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
                                            <input
                                                id="email"
                                                type="email"
                                                required
                                                tabIndex={2}
                                                autoComplete="email"
                                                name="email"
                                                placeholder="nama@email.com"
                                                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/50 pr-3.5 pl-10 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-600/10"
                                            />
                                        </div>
                                        <InputError message={errors.email} className="text-xs text-rose-600" />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label htmlFor="password" className="block text-xs font-bold text-slate-700">
                                            Kata Sandi <span className="text-rose-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <Lock className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2 text-slate-400" />
                                            <PasswordInput
                                                id="password"
                                                required
                                                tabIndex={3}
                                                autoComplete="new-password"
                                                name="password"
                                                placeholder="Minimal 8 karakter"
                                                passwordrules={passwordRules}
                                                className="h-11 rounded-xl border-slate-200 bg-slate-50/50 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10"
                                            />
                                        </div>
                                        <InputError message={errors.password} className="text-xs text-rose-600" />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label htmlFor="password_confirmation" className="block text-xs font-bold text-slate-700">
                                            Konfirmasi Kata Sandi <span className="text-rose-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <Lock className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2 text-slate-400" />
                                            <PasswordInput
                                                id="password_confirmation"
                                                required
                                                tabIndex={4}
                                                autoComplete="new-password"
                                                name="password_confirmation"
                                                placeholder="Ulangi kata sandi"
                                                passwordrules={passwordRules}
                                                className="h-11 rounded-xl border-slate-200 bg-slate-50/50 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10"
                                            />
                                        </div>
                                        <InputError message={errors.password_confirmation} className="text-xs text-rose-600" />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        tabIndex={5}
                                        data-test="register-user-button"
                                        className="mt-2 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#181A20] px-4 text-sm font-bold text-[#d2f442] shadow-sm transition hover:bg-black active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65"
                                    >
                                        {processing ? (
                                            <Spinner className="size-4 text-[#d2f442]" />
                                        ) : (
                                            <>
                                                <span>Daftar Akun PPDB</span>
                                                <ArrowRight className="size-4" />
                                            </>
                                        )}
                                    </button>

                                    <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-center text-xs text-slate-600">
                                        Siswa PKL, guru, atau pembimbing industri?{' '}
                                        <Link href={login()} tabIndex={6} className="font-bold text-slate-900 hover:underline">
                                            Masuk Portal PKL &rarr;
                                        </Link>
                                    </div>
                                </>
                            )}
                        </Form>
                    </motion.div>
                </div>

                {/* Footer */}
                <footer className="pt-4 text-center text-[11px] text-slate-400 sm:text-left">
                    &copy; {new Date().getFullYear()} SIARISA &middot; SMK Islam Terpadu Ar-Risalah Cariu
                </footer>
            </main>
        </div>
    );
}

Register.layout = (page: React.ReactNode) => page;
