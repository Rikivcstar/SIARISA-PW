import { Form, Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    faArrowLeft,
    faArrowRight,
    faGraduationCap,
    faUserPlus,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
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
        <div className="min-h-screen bg-white font-sans text-[#171a20] selection:bg-[#d2f442] selection:text-[#181A20] lg:grid lg:grid-cols-2">
            <Head title="Login Portal PPDB - SIARISA" />

            <main className="flex min-h-screen flex-col px-6 py-6 sm:px-10 sm:py-8 lg:px-14 xl:px-20">
                <header className="flex items-center justify-between gap-4">
                    <Link href="/" className="flex items-center gap-3" aria-label="SIARISA, kembali ke beranda">
                        <img src="/images/logo-ar-risalah.png" alt="Logo SMK IT Ar-Risalah" className="size-11 object-contain" />
                        <span>
                            <span className="block text-lg font-extrabold tracking-tight text-slate-900">SIARISA <span className="text-[#174b70]">PPDB</span></span>
                            <span className="block text-[11px] text-slate-500">Portal calon siswa baru</span>
                        </span>
                    </Link>
                    <Link href="/" className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50">
                        <FontAwesomeIcon icon={faArrowLeft} className="size-3" />
                        <span className="hidden sm:inline">Beranda</span>
                    </Link>
                </header>

                <div className="flex flex-1 items-center justify-center py-12 sm:py-16 lg:py-10">
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                        className="w-full max-w-[420px]"
                    >
                        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#a9c82e]/40 bg-[#d2f442]/25 px-3.5 py-2 text-xs font-bold text-[#394817]">
                            <FontAwesomeIcon icon={faGraduationCap} className="size-3.5" />
                            <span>{activeWave ? activeWave.name : 'Portal Calon Siswa PPDB'}</span>
                        </div>

                        <h1 className="text-3xl font-extrabold tracking-[-0.04em] text-slate-900 sm:text-4xl">Selamat datang kembali</h1>
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            Masuk untuk melengkapi biodata, mengunggah berkas, dan memantau hasil seleksi PPDB.
                        </p>

                        {status && (
                            <div role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-700">
                                {status}
                            </div>
                        )}

                        <Form {...store.form()} resetOnSuccess={['password']} className="mt-8 flex flex-col gap-5">
                            {({ processing, errors }) => (
                                <>
                                    <input type="hidden" name="portal" value="ppdb" />

                                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="space-y-2">
                                        <label htmlFor="email" className="text-sm font-semibold text-slate-700">Email pendaftaran</label>
                                        <input
                                            id="email"
                                            type="email"
                                            name="email"
                                            required
                                            autoFocus
                                            tabIndex={1}
                                            autoComplete="email"
                                            placeholder="nama@email.com"
                                            className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs outline-none transition focus:border-[#174b70] focus:ring-4 focus:ring-[#174b70]/10"
                                        />
                                        <InputError message={errors.email} className="text-xs text-rose-600" />
                                    </motion.div>

                                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }} className="space-y-2">
                                        <label htmlFor="password" className="text-sm font-semibold text-slate-700">Password</label>
                                        <div className="relative">
                                            <input
                                                id="password"
                                                type={showPassword ? 'text' : 'password'}
                                                name="password"
                                                required
                                                tabIndex={2}
                                                autoComplete="current-password"
                                                placeholder="Masukkan password"
                                                className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 pr-12 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs outline-none transition focus:border-[#174b70] focus:ring-4 focus:ring-[#174b70]/10"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((visible) => !visible)}
                                                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                                                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-400 transition hover:text-slate-700"
                                                tabIndex={-1}
                                            >
                                                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                            </button>
                                        </div>
                                        <InputError message={errors.password} className="text-xs text-rose-600" />
                                    </motion.div>

                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-2.5">
                                            <Checkbox id="remember" name="remember" tabIndex={3} className="size-4 rounded border-slate-300 data-[state=checked]:border-[#174b70] data-[state=checked]:bg-[#174b70]" />
                                            <label htmlFor="remember" className="cursor-pointer text-sm text-slate-600">Ingat saya</label>
                                        </div>
                                        {canResetPassword && (
                                            <Link href={request()} className="text-sm font-semibold text-[#174b70] transition hover:text-[#10233c] hover:underline" tabIndex={5}>
                                                Lupa password?
                                            </Link>
                                        )}
                                    </div>

                                    <motion.button
                                        type="submit"
                                        disabled={processing}
                                        tabIndex={4}
                                        whileHover={processing ? undefined : { y: -1 }}
                                        whileTap={processing ? undefined : { scale: 0.99 }}
                                        className="mt-1 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#171a20] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-black focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#171a20]/15 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {processing ? <Spinner className="size-4 text-[#d2f442]" /> : null}
                                        <span>{processing ? 'Memproses…' : 'Masuk ke Portal PPDB'}</span>
                                        {!processing && <FontAwesomeIcon icon={faArrowRight} className="size-3 text-[#d2f442]" />}
                                    </motion.button>
                                </>
                            )}
                        </Form>

                        <p className="mt-7 text-center text-sm text-slate-500">
                            Belum punya akun?{' '}
                            <Link href={register()} className="font-bold text-[#174b70] hover:underline">Daftar PPDB</Link>
                        </p>
                        <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-500">
                            Siswa PKL, guru, atau mitra industri?{' '}
                            <Link href={login()} className="font-bold text-slate-800 hover:underline">Masuk portal PKL</Link>
                        </div>
                    </motion.div>
                </div>

                <footer className="pt-4 text-center text-[11px] text-slate-400 sm:text-left">
                    © {new Date().getFullYear()} SIARISA · SMK Islam Terpadu Ar-Risalah Cariu
                </footer>
            </main>

            <aside className="relative hidden min-h-screen overflow-hidden bg-[#10233c] text-white lg:block">
                <img
                    src="https://images.unsplash.com/photo-1758270704524-596810e891b5?auto=format&fit=crop&w=1800&q=85"
                    alt="Para siswa belajar bersama di ruang kelas"
                    className="absolute inset-0 size-full object-cover"
                    fetchPriority="high"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#10233c]/75 via-[#10233c]/15 to-[#10233c]/80" />
                <div className="relative z-10 flex min-h-screen flex-col justify-between p-10 xl:p-14">
                    <div className="max-w-lg">
                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#d2f442]">Langkah awal menuju masa depan</span>
                        <h2 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-[-0.045em] xl:text-5xl">Temukan ruang untuk tumbuh dan berkarya.</h2>
                        <p className="mt-4 max-w-sm text-sm leading-6 text-white/85">Mulai perjalanan pendidikan bersama sekolah dan mitra industri dalam satu ekosistem SIARISA.</p>
                    </div>

                    <div className="flex items-end justify-between gap-4 border-t border-white/35 pt-5 text-xs text-white/85">
                        <span>PPDB terintegrasi · Jurnal · Presensi · Sertifikat PKL</span>
                        <a href="https://unsplash.com/photos/students-smiling-in-a-lecture-hall-classroom-NGLWZV4xOPg" target="_blank" rel="noreferrer" className="shrink-0 underline decoration-white/50 underline-offset-4 hover:text-white">
                            Foto: Unsplash
                        </a>
                    </div>
                </div>
            </aside>
        </div>
    );
}

PpdbLogin.layout = (page: React.ReactNode) => page;
