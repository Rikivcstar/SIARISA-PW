import { Head, router, useForm } from '@inertiajs/react';
import {
    faAward,
    faEye,
    faFloppyDisk,
    faGear,
    faImage,
    faPalette,
    faRotateLeft,
    faSchool,
    faUpload,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useRef, useState } from 'react';
import { useSiarisaAlert } from '@/components/siarisa-alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface SettingsData {
    school_name: string;
    school_short_name: string;
    school_address: string;
    school_phone: string;
    school_email: string;
    school_npsn: string;
    foundation_name: string;
    headmaster_name: string;
    headmaster_nip: string;
    cert_title: string;
    cert_subtitle: string;
    cert_given_to_text: string;
    cert_narrative_prefix: string;
    cert_city: string;
    cert_primary_color: string;
    cert_accent_color: string;
}

interface Props {
    settings: SettingsData;
    certBgUrl: string;
    hasCustomBg: boolean;
}

export default function MasterSettingsIndex({ settings, certBgUrl, hasCustomBg }: Props) {
    const { deleteConfirm } = useSiarisaAlert();
    const [activeTab, setActiveTab] = useState<'certificate' | 'school'>('certificate');
    const [previewImage, setPreviewImage] = useState<string>(certBgUrl);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { data, setData, post, processing, errors } = useForm<
        SettingsData & { cert_bg: File | null }
    >({
        ...settings,
        cert_bg: null,
    });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setData('cert_bg', file);
        setPreviewImage(URL.createObjectURL(file));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/master/settings', {
            forceFormData: true,
        });
    };

    const handleResetBg = () => {
        deleteConfirm(
            'Reset Bingkai Sertifikat',
            'Kembalikan bingkai background sertifikat ke desain bawaan (default)?',
            () => {
                router.delete('/master/settings/certificate-bg', {
                    onSuccess: () => {
                        setData('cert_bg', null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                        setPreviewImage('/images/certificate-bg.png');
                    },
                });
            },
        );
    };

    return (
        <>
            <Head title="Pengaturan Sekolah & Sertifikat - SIARISA" />

            <div className="flex flex-col gap-6 p-4 md:p-8 max-w-6xl mx-auto w-full bg-background min-h-screen">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-2xl bg-[#181A20] text-white">
                                <FontAwesomeIcon icon={faGear} className="size-4 text-[#D2F442]" />
                            </div>
                            <h1 className="text-2xl font-black tracking-tight text-foreground">
                                Pengaturan Sekolah & Sertifikat
                            </h1>
                        </div>
                        <p className="text-xs md:text-sm text-muted-foreground mt-1.5">
                            Sesuaikan identitas sekolah, teks dinamis sertifikat PKL, warna, dan bingkai background PDF.
                        </p>
                    </div>

                    <a
                        href="/master/settings/certificate-preview"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-card hover:bg-muted px-4 py-2.5 text-xs font-extrabold text-foreground shadow-xs transition-colors"
                    >
                        <FontAwesomeIcon icon={faEye} className="size-3.5 text-[#2563EB]" />
                        <span>Preview PDF Sertifikat</span>
                    </a>
                </div>

                {/* Tabs */}
                <div className="flex items-center gap-2 bg-card border border-border p-1.5 rounded-2xl w-fit shadow-xs">
                    <button
                        type="button"
                        onClick={() => setActiveTab('certificate')}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                            activeTab === 'certificate'
                                ? 'bg-[#181A20] text-white shadow-xs'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        <FontAwesomeIcon
                            icon={faAward}
                            className={activeTab === 'certificate' ? 'text-[#D2F442]' : ''}
                        />
                        <span>Sertifikat PKL & Bingkai</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('school')}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                            activeTab === 'school'
                                ? 'bg-[#181A20] text-white shadow-xs'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        <FontAwesomeIcon
                            icon={faSchool}
                            className={activeTab === 'school' ? 'text-[#D2F442]' : ''}
                        />
                        <span>Identitas Sekolah</span>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* TAB 1: PENGATURAN SERTIFIKAT PKL */}
                    {activeTab === 'certificate' && (
                        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                            {/* Left: Form Teks Dinamis & Pejabat */}
                            <div className="lg:col-span-3 rounded-3xl border border-border bg-card p-6 shadow-xs space-y-5">
                                <div className="border-b border-border pb-3">
                                    <h2 className="text-base font-black text-foreground">Konten Dinamis Sertifikat</h2>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Semua perubahan akan otomatis diterapkan pada sertifikat PKL yang diunduh.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="cert_title" className="text-xs font-bold text-foreground">
                                            Judul Utama Sertifikat <span className="text-[#FF6B4A]">*</span>
                                        </Label>
                                        <Input
                                            id="cert_title"
                                            value={data.cert_title}
                                            onChange={(e) => setData('cert_title', e.target.value)}
                                            placeholder="SERTIFIKAT"
                                            className="mt-1 text-sm rounded-xl"
                                        />
                                        {errors.cert_title && (
                                            <p className="text-xs text-[#FF6B4A] mt-1">{errors.cert_title}</p>
                                        )}
                                    </div>

                                    <div>
                                        <Label htmlFor="cert_given_to_text" className="text-xs font-bold text-foreground">
                                            Teks Pengantar Penerima <span className="text-[#FF6B4A]">*</span>
                                        </Label>
                                        <Input
                                            id="cert_given_to_text"
                                            value={data.cert_given_to_text}
                                            onChange={(e) => setData('cert_given_to_text', e.target.value)}
                                            placeholder="diberikan kepada:"
                                            className="mt-1 text-sm rounded-xl"
                                        />
                                        {errors.cert_given_to_text && (
                                            <p className="text-xs text-[#FF6B4A] mt-1">{errors.cert_given_to_text}</p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="cert_subtitle" className="text-xs font-bold text-foreground">
                                        Sub-Judul Header Sekolah (opsional)
                                    </Label>
                                    <Input
                                        id="cert_subtitle"
                                        value={data.cert_subtitle}
                                        onChange={(e) => setData('cert_subtitle', e.target.value)}
                                        placeholder="Terakreditasi B • Sistem Informasi PKL (SIARISA)"
                                        className="mt-1 text-sm rounded-xl"
                                    />
                                    {errors.cert_subtitle && (
                                        <p className="text-xs text-[#FF6B4A] mt-1">{errors.cert_subtitle}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="cert_narrative_prefix" className="text-xs font-bold text-foreground">
                                        Kalimat Narasi Pembuka <span className="text-[#FF6B4A]">*</span>
                                    </Label>
                                    <textarea
                                        id="cert_narrative_prefix"
                                        rows={2}
                                        value={data.cert_narrative_prefix}
                                        onChange={(e) => setData('cert_narrative_prefix', e.target.value)}
                                        className="mt-1 flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    />
                                    {errors.cert_narrative_prefix && (
                                        <p className="text-xs text-[#FF6B4A] mt-1">{errors.cert_narrative_prefix}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                        <Label htmlFor="cert_city" className="text-xs font-bold text-foreground">
                                            Kota Penerbitan <span className="text-[#FF6B4A]">*</span>
                                        </Label>
                                        <Input
                                            id="cert_city"
                                            value={data.cert_city}
                                            onChange={(e) => setData('cert_city', e.target.value)}
                                            placeholder="Cariu"
                                            className="mt-1 text-sm rounded-xl"
                                        />
                                        {errors.cert_city && (
                                            <p className="text-xs text-[#FF6B4A] mt-1">{errors.cert_city}</p>
                                        )}
                                    </div>

                                    <div>
                                        <Label htmlFor="headmaster_name" className="text-xs font-bold text-foreground">
                                            Nama Kepala Sekolah <span className="text-[#FF6B4A]">*</span>
                                        </Label>
                                        <Input
                                            id="headmaster_name"
                                            value={data.headmaster_name}
                                            onChange={(e) => setData('headmaster_name', e.target.value)}
                                            className="mt-1 text-sm rounded-xl"
                                        />
                                        {errors.headmaster_name && (
                                            <p className="text-xs text-[#FF6B4A] mt-1">{errors.headmaster_name}</p>
                                        )}
                                    </div>

                                    <div>
                                        <Label htmlFor="headmaster_nip" className="text-xs font-bold text-foreground">
                                            NIP Kepala Sekolah
                                        </Label>
                                        <Input
                                            id="headmaster_nip"
                                            value={data.headmaster_nip}
                                            onChange={(e) => setData('headmaster_nip', e.target.value)}
                                            className="mt-1 text-sm rounded-xl"
                                        />
                                        {errors.headmaster_nip && (
                                            <p className="text-xs text-[#FF6B4A] mt-1">{errors.headmaster_nip}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Warna Aksen */}
                                <div className="pt-2 border-t border-border">
                                    <div className="flex items-center gap-2 mb-3">
                                        <FontAwesomeIcon icon={faPalette} className="size-3.5 text-muted-foreground" />
                                        <span className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                                            Tema Warna Tipografi Sertifikat
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="cert_primary_color" className="text-xs font-bold text-foreground">
                                                Warna Utama (Judul & Nama)
                                            </Label>
                                            <div className="mt-1 flex items-center gap-2">
                                                <input
                                                    type="color"
                                                    value={data.cert_primary_color}
                                                    onChange={(e) => setData('cert_primary_color', e.target.value)}
                                                    className="h-9 w-11 cursor-pointer rounded-lg border border-border bg-background p-0.5"
                                                />
                                                <Input
                                                    id="cert_primary_color"
                                                    value={data.cert_primary_color}
                                                    onChange={(e) => setData('cert_primary_color', e.target.value)}
                                                    className="text-sm font-mono rounded-xl"
                                                />
                                            </div>
                                            {errors.cert_primary_color && (
                                                <p className="text-xs text-[#FF6B4A] mt-1">{errors.cert_primary_color}</p>
                                            )}
                                        </div>

                                        <div>
                                            <Label htmlFor="cert_accent_color" className="text-xs font-bold text-foreground">
                                                Warna Aksen (Nomor, DUDI, Garis)
                                            </Label>
                                            <div className="mt-1 flex items-center gap-2">
                                                <input
                                                    type="color"
                                                    value={data.cert_accent_color}
                                                    onChange={(e) => setData('cert_accent_color', e.target.value)}
                                                    className="h-9 w-11 cursor-pointer rounded-lg border border-border bg-background p-0.5"
                                                />
                                                <Input
                                                    id="cert_accent_color"
                                                    value={data.cert_accent_color}
                                                    onChange={(e) => setData('cert_accent_color', e.target.value)}
                                                    className="text-sm font-mono rounded-xl"
                                                />
                                            </div>
                                            {errors.cert_accent_color && (
                                                <p className="text-xs text-[#FF6B4A] mt-1">{errors.cert_accent_color}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right: Bingkai Background Upload & Preview */}
                            <div className="lg:col-span-2 rounded-3xl border border-border bg-card p-6 shadow-xs flex flex-col justify-between gap-4">
                                <div className="space-y-4">
                                    <div className="border-b border-border pb-3 flex items-center justify-between">
                                        <div>
                                            <h2 className="text-base font-black text-foreground flex items-center gap-2">
                                                <FontAwesomeIcon icon={faImage} className="size-4 text-[#D2F442]" />
                                                Bingkai Sertifikat
                                            </h2>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                Rekomendasi A4 Landscape (PNG/JPG, maks 5 MB).
                                            </p>
                                        </div>
                                        {hasCustomBg && (
                                            <span className="rounded-full bg-[#D2F442]/20 px-2.5 py-0.5 text-[10px] font-black text-foreground dark:text-[#D2F442] border border-[#D2F442]/40">
                                                KUSTOM
                                            </span>
                                        )}
                                    </div>

                                    {/* Live Frame Preview */}
                                    <div className="relative aspect-[297/210] w-full overflow-hidden rounded-2xl border border-border bg-white shadow-inner">
                                        <img
                                            src={previewImage}
                                            alt="Preview Bingkai Sertifikat"
                                            className="h-full w-full object-cover"
                                        />
                                        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center pointer-events-none">
                                            <span
                                                className="text-[8px] font-bold uppercase tracking-wider"
                                                style={{ color: data.cert_primary_color }}
                                            >
                                                {data.school_name}
                                            </span>
                                            <span
                                                className="text-base font-serif font-bold tracking-widest mt-1"
                                                style={{ color: data.cert_primary_color }}
                                            >
                                                {data.cert_title || 'SERTIFIKAT'}
                                            </span>
                                            <span className="text-[8px] text-slate-600 mt-0.5">
                                                {data.cert_given_to_text}
                                            </span>
                                            <span
                                                className="text-xs font-bold mt-1 border-b px-3 pb-0.5"
                                                style={{
                                                    color: data.cert_primary_color,
                                                    borderColor: data.cert_primary_color,
                                                }}
                                            >
                                                NAMA SISWA PKL
                                            </span>
                                        </div>
                                    </div>

                                    {/* Upload Input */}
                                    <div>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept=".png,.jpg,.jpeg"
                                            onChange={handleFileChange}
                                            className="hidden"
                                            id="cert_bg_upload"
                                        />
                                        <label
                                            htmlFor="cert_bg_upload"
                                            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-background hover:bg-muted px-4 py-3 text-xs font-bold text-foreground cursor-pointer transition-colors"
                                        >
                                            <FontAwesomeIcon icon={faUpload} className="size-3.5 text-[#D2F442]" />
                                            <span>
                                                {data.cert_bg ? data.cert_bg.name : 'Pilih File Bingkai Baru (PNG/JPG)'}
                                            </span>
                                        </label>
                                        {errors.cert_bg && (
                                            <p className="text-xs text-[#FF6B4A] mt-1">{errors.cert_bg}</p>
                                        )}
                                    </div>
                                </div>

                                {hasCustomBg && (
                                    <button
                                        type="button"
                                        onClick={handleResetBg}
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#FF6B4A]/30 bg-[#FF6B4A]/10 hover:bg-[#FF6B4A]/20 px-4 py-2 text-xs font-bold text-[#FF6B4A] transition-colors cursor-pointer"
                                    >
                                        <FontAwesomeIcon icon={faRotateLeft} className="size-3.5" />
                                        <span>Reset ke Bingkai Default</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* TAB 2: IDENTITAS SEKOLAH */}
                    {activeTab === 'school' && (
                        <div className="rounded-3xl border border-border bg-card p-6 shadow-xs space-y-5">
                            <div className="border-b border-border pb-3">
                                <h2 className="text-base font-black text-foreground">Identitas Resmi Sekolah</h2>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    Informasi ini digunakan pada kop dokumen resmi, sertifikat, dan header sistem.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="school_name" className="text-xs font-bold text-foreground">
                                        Nama Lengkap Sekolah <span className="text-[#FF6B4A]">*</span>
                                    </Label>
                                    <Input
                                        id="school_name"
                                        value={data.school_name}
                                        onChange={(e) => setData('school_name', e.target.value)}
                                        className="mt-1 text-sm rounded-xl"
                                    />
                                    {errors.school_name && (
                                        <p className="text-xs text-[#FF6B4A] mt-1">{errors.school_name}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="school_short_name" className="text-xs font-bold text-foreground">
                                        Nama Singkat Sekolah <span className="text-[#FF6B4A]">*</span>
                                    </Label>
                                    <Input
                                        id="school_short_name"
                                        value={data.school_short_name}
                                        onChange={(e) => setData('school_short_name', e.target.value)}
                                        className="mt-1 text-sm rounded-xl"
                                    />
                                    {errors.school_short_name && (
                                        <p className="text-xs text-[#FF6B4A] mt-1">{errors.school_short_name}</p>
                                    )}
                                </div>

                                <div className="sm:col-span-2">
                                    <Label htmlFor="school_address" className="text-xs font-bold text-foreground">
                                        Alamat Lengkap Sekolah <span className="text-[#FF6B4A]">*</span>
                                    </Label>
                                    <textarea
                                        id="school_address"
                                        rows={2}
                                        value={data.school_address}
                                        onChange={(e) => setData('school_address', e.target.value)}
                                        className="mt-1 flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    />
                                    {errors.school_address && (
                                        <p className="text-xs text-[#FF6B4A] mt-1">{errors.school_address}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="foundation_name" className="text-xs font-bold text-foreground">
                                        Nama Yayasan
                                    </Label>
                                    <Input
                                        id="foundation_name"
                                        value={data.foundation_name}
                                        onChange={(e) => setData('foundation_name', e.target.value)}
                                        className="mt-1 text-sm rounded-xl"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="school_npsn" className="text-xs font-bold text-foreground">
                                        NPSN
                                    </Label>
                                    <Input
                                        id="school_npsn"
                                        value={data.school_npsn}
                                        onChange={(e) => setData('school_npsn', e.target.value)}
                                        className="mt-1 text-sm rounded-xl"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="school_phone" className="text-xs font-bold text-foreground">
                                        No. Telepon
                                    </Label>
                                    <Input
                                        id="school_phone"
                                        value={data.school_phone}
                                        onChange={(e) => setData('school_phone', e.target.value)}
                                        className="mt-1 text-sm rounded-xl"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="school_email" className="text-xs font-bold text-foreground">
                                        Email Sekolah
                                    </Label>
                                    <Input
                                        id="school_email"
                                        type="email"
                                        value={data.school_email}
                                        onChange={(e) => setData('school_email', e.target.value)}
                                        className="mt-1 text-sm rounded-xl"
                                    />
                                    {errors.school_email && (
                                        <p className="text-xs text-[#FF6B4A] mt-1">{errors.school_email}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Submit Footer */}
                    <div className="flex items-center justify-end gap-3">
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-2 rounded-2xl bg-[#181A20] hover:bg-black px-6 py-3 text-sm font-extrabold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                        >
                            <FontAwesomeIcon icon={faFloppyDisk} className="text-[#D2F442]" />
                            <span>{processing ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}
