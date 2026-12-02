import { Form, Head } from '@inertiajs/react';
import { Spinner } from '@/components/ui/spinner';
import GeometricBackground from '@/components/geometric-background';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { login } from '@/routes';
import { store } from '@/routes/register';

type Props = {
    passwordRules: string;
};

export default function Register({ passwordRules }: Props) {
    return (
        <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-white font-sans text-slate-800 selection:bg-emerald-600 selection:text-white">
            <Head title="Daftar Akun - SIARISA PKL Ar-Risalah" />
            <GeometricBackground />

            <header className="relative z-10 flex w-full shrink-0 items-center justify-between gap-4 px-6 py-4 backdrop-blur-xs sm:px-10 lg:px-16">
                <div className="flex items-center gap-3">
                    <img src="/images/logo-ar-risalah.png" alt="Logo SIARISA" className="size-11 object-contain sm:size-12" />
                    <div>
                        <span className="block text-xl font-black tracking-tight text-slate-900 sm:text-2xl">SIARISA</span>
                        <p className="text-[11px] text-slate-500 sm:text-xs">Sistem Informasi Manajemen PKL Terintegrasi PPDB</p>
                    </div>
                </div>
                <div className="hidden items-center gap-3 sm:flex">
                    <div className="text-right">
                        <p className="text-xs font-bold tracking-tight text-slate-900 sm:text-sm">SMK YAYASAN AR-RISALAH</p>
                        <p className="text-[11px] text-slate-500">CARIU - JONGGOL</p>
                    </div>
                    <img src="/images/logo-ar-risalah.png" alt="Logo Yayasan Ar-Risalah" className="size-10 object-contain sm:size-11" />
                </div>
            </header>

            <main className="relative z-10 flex flex-1 items-center justify-center overflow-y-auto px-6 py-6 sm:px-10 lg:px-16">
                <div className="flex w-full max-w-6xl items-center justify-between gap-8 py-6 lg:gap-16">
                    <div className="hidden flex-1 select-none items-center justify-center lg:flex">
                        <div className="w-full max-w-[500px]">
                            <img src="/images/Online_transparent.gif" alt="Ilustrasi pembelajaran dan praktik kerja lapangan" className="w-full object-contain" />
                        </div>
                    </div>

                    <section className="mx-auto w-full max-w-[420px] shrink-0 lg:mx-0">
                        <div className="mb-6">
                            <div className="mb-1.5 flex items-center gap-2">
                                <img src="/images/logo-ar-risalah.png" alt="" className="size-7 object-contain" />
                                <span className="text-base font-extrabold tracking-tight text-slate-900">SIARISA</span>
                            </div>
                            <h1 className="flex items-center gap-2 text-3xl font-extrabold tracking-tight text-slate-900">Buat Akun Baru</h1>
                            <p className="mt-1 text-sm text-slate-600">Daftarkan akun untuk memulai proses penerimaan siswa baru.</p>
                            <div className="mt-3 space-y-0.5 border-t border-slate-200/60 pt-2 text-xs leading-relaxed text-slate-500">
                                <p>Akun ini digunakan untuk melanjutkan pendaftaran <strong className="text-slate-700">calon siswa (PPDB)</strong>.</p>
                                <p>Gunakan alamat email yang aktif agar mudah menerima informasi pendaftaran.</p>
                            </div>
                        </div>

                        <Form {...store.form()} resetOnSuccess={['password', 'password_confirmation']} disableWhileProcessing className="flex flex-col gap-4">
                            {({ processing, errors }) => (
                                <>
                                    <div className="space-y-1">
                                        <label htmlFor="name" className="text-xs font-medium text-slate-700">Nama Lengkap</label>
                                        <input id="name" type="text" required autoFocus tabIndex={1} autoComplete="name" name="name" placeholder="Nama lengkap sesuai identitas" className="w-full rounded-lg border border-slate-300 bg-white/90 px-3.5 py-2.5 text-sm text-slate-900 shadow-xs transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20" />
                                        <InputError message={errors.name} className="mt-1 text-xs text-rose-600" />
                                    </div>

                                    <div className="space-y-1">
                                        <label htmlFor="email" className="text-xs font-medium text-slate-700">Alamat Email</label>
                                        <input id="email" type="email" required tabIndex={2} autoComplete="email" name="email" placeholder="nama@email.com" className="w-full rounded-lg border border-slate-300 bg-white/90 px-3.5 py-2.5 text-sm text-slate-900 shadow-xs transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20" />
                                        <InputError message={errors.email} className="mt-1 text-xs text-rose-600" />
                                    </div>

                                    <div className="space-y-1">
                                        <label htmlFor="password" className="text-xs font-medium text-slate-700">Kata Sandi</label>
                                        <PasswordInput id="password" required tabIndex={3} autoComplete="new-password" name="password" placeholder="Buat kata sandi" passwordrules={passwordRules} className="rounded-lg border-slate-300 bg-white/90 px-3.5 py-2.5 pr-10 text-sm shadow-xs placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-600/20" />
                                        <InputError message={errors.password} className="mt-1 text-xs text-rose-600" />
                                    </div>

                                    <div className="space-y-1">
                                        <label htmlFor="password_confirmation" className="text-xs font-medium text-slate-700">Konfirmasi Kata Sandi</label>
                                        <PasswordInput id="password_confirmation" required tabIndex={4} autoComplete="new-password" name="password_confirmation" placeholder="Ulangi kata sandi" passwordrules={passwordRules} className="rounded-lg border-slate-300 bg-white/90 px-3.5 py-2.5 pr-10 text-sm shadow-xs placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-600/20" />
                                        <InputError message={errors.password_confirmation} className="mt-1 text-xs text-rose-600" />
                                    </div>

                                    <button type="submit" disabled={processing} tabIndex={5} data-test="register-user-button" className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-emerald-500 py-3 text-center text-sm font-bold tracking-wider text-white shadow-sm transition-all hover:bg-emerald-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70">
                                        {processing && <Spinner className="size-4 text-white" />}
                                        <span>BUAT AKUN</span>
                                    </button>

                                    <p className="pt-1 text-center text-xs text-slate-500">Sudah memiliki akun?{' '}
                                        <TextLink href={login()} tabIndex={6} className="font-semibold text-emerald-700 hover:text-emerald-900 hover:underline">Masuk</TextLink>
                                    </p>
                                </>
                            )}
                        </Form>
                    </section>
                </div>
            </main>

            <footer className="relative z-10 w-full shrink-0 px-6 py-3.5 text-center text-xs text-slate-400 sm:px-10 lg:px-16">
                <p>&copy; {new Date().getFullYear()} Yayasan Ar-Risalah Cariu. Sistem Informasi Manajemen PKL Terintegrasi PPDB.</p>
            </footer>
        </div>
    );
}

Register.layout = (page: React.ReactNode) => page;
