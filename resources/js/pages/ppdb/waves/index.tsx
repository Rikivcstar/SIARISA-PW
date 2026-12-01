import { Head, router, useForm } from '@inertiajs/react';
import {
    faCalendarDays,
    faCircleCheck,
    faLayerGroup,
    faPenToSquare,
    faPlus,
    faToggleOff,
    faToggleOn,
    faTrash,
    faUsers,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useState } from 'react';
import { useSiarisaAlert } from '@/components/siarisa-alert';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatDateIndo } from '@/lib/utils';

interface PpdbWave {
    id: number;
    name: string;
    quota_dkv: number;
    quota_mplb: number;
    quota_lps: number;
    open_at: string;
    close_at: string;
    is_active: boolean;
    applicants_count: number;
}

interface Props {
    waves: PpdbWave[];
}

export default function PpdbWavesIndex({ waves }: Props) {
    const { deleteConfirm } = useSiarisaAlert();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingWave, setEditingWave] = useState<PpdbWave | null>(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        quota_dkv: 36,
        quota_mplb: 36,
        quota_lps: 36,
        open_at: '',
        close_at: '',
    });

    const openCreateModal = () => {
        setEditingWave(null);
        reset();
        clearErrors();
        setData({
            name: '',
            quota_dkv: 36,
            quota_mplb: 36,
            quota_lps: 36,
            open_at: '',
            close_at: '',
        });
        setIsModalOpen(true);
    };

    const openEditModal = (wave: PpdbWave) => {
        setEditingWave(wave);
        clearErrors();
        setData({
            name: wave.name,
            quota_dkv: wave.quota_dkv,
            quota_mplb: wave.quota_mplb,
            quota_lps: wave.quota_lps,
            open_at: wave.open_at.slice(0, 16),
            close_at: wave.close_at.slice(0, 16),
        });
        setIsModalOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingWave) {
            put(`/ppdb/waves/${editingWave.id}`, {
                onSuccess: () => {
                    setIsModalOpen(false);
                    reset();
                },
            });
        } else {
            post('/ppdb/waves', {
                onSuccess: () => {
                    setIsModalOpen(false);
                    reset();
                },
            });
        }
    };

    const handleDelete = (wave: PpdbWave) => {
        deleteConfirm(
            'Hapus Gelombang PPDB',
            `Yakin ingin menghapus gelombang "${wave.name}"? Semua data pendaftar di gelombang ini juga akan terhapus.`,
            () => router.delete(`/ppdb/waves/${wave.id}`),
        );
    };

    const handleToggle = (wave: PpdbWave) => {
        router.post(`/ppdb/waves/${wave.id}/toggle-active`);
    };

    const activeWave = waves.find((w) => w.is_active);
    const totalApplicants = waves.reduce((sum, w) => sum + (w.applicants_count || 0), 0);

    return (
        <>
            <Head title="Gelombang & Kuota PPDB - SIARISA" />

            <div className="flex flex-col gap-6 p-4 md:p-8 max-w-7xl mx-auto w-full bg-background min-h-screen">
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-2xl bg-[#181A20] text-white">
                                <FontAwesomeIcon icon={faLayerGroup} className="size-4 text-[#D2F442]" />
                            </div>
                            <h1 className="text-2xl font-black tracking-tight text-foreground">
                                Gelombang & Kuota PPDB
                            </h1>
                        </div>
                        <p className="text-xs md:text-sm text-muted-foreground mt-1.5">
                            Kelola gelombang penerimaan peserta didik baru beserta kuota per jurusan.
                        </p>
                    </div>

                    <button
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#181A20] hover:bg-black px-5 py-3 text-sm font-extrabold text-white shadow-xs transition-colors cursor-pointer"
                    >
                        <FontAwesomeIcon icon={faPlus} className="text-[#D2F442]" />
                        <span>Tambah Gelombang</span>
                    </button>
                </div>

                {/* Summary Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="rounded-2xl border border-border bg-card p-5 shadow-xs hover:border-[#D2F442] transition-colors">
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Gelombang</p>
                            <div className="flex size-9 items-center justify-center rounded-xl bg-muted text-foreground">
                                <FontAwesomeIcon icon={faLayerGroup} className="size-4" />
                            </div>
                        </div>
                        <p className="text-2xl font-black text-foreground mt-2">{waves.length}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">Periode pendaftaran terdaftar</p>
                    </div>
                    <div className="rounded-2xl border border-border bg-card p-5 shadow-xs hover:border-[#D2F442] transition-colors">
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Gelombang Aktif</p>
                            <div className="flex size-9 items-center justify-center rounded-xl bg-[#D2F442]/20 text-foreground dark:text-[#D2F442]">
                                <FontAwesomeIcon icon={faCircleCheck} className="size-4" />
                            </div>
                        </div>
                        <p className="text-lg font-black text-foreground dark:text-[#D2F442] mt-2.5 truncate">
                            {activeWave ? activeWave.name : 'Tidak Ada'}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            {activeWave ? 'Sedang menerima pendaftaran' : 'Aktifkan salah satu gelombang'}
                        </p>
                    </div>
                    <div className="rounded-2xl border border-border bg-card p-5 shadow-xs hover:border-[#D2F442] transition-colors">
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Pendaftar</p>
                            <div className="flex size-9 items-center justify-center rounded-xl bg-muted text-foreground">
                                <FontAwesomeIcon icon={faUsers} className="size-4" />
                            </div>
                        </div>
                        <p className="text-2xl font-black text-foreground mt-2">{totalApplicants}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">Akumulasi seluruh gelombang</p>
                    </div>
                </div>

                {/* Data Table */}
                <div className="rounded-3xl border border-border bg-card shadow-xs overflow-hidden">
                    {waves.length === 0 ? (
                        <div className="p-12 text-center">
                            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-background text-muted-foreground mb-3">
                                <FontAwesomeIcon icon={faLayerGroup} className="size-5" />
                            </div>
                            <p className="text-sm font-bold text-foreground">Belum Ada Gelombang PPDB</p>
                            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                                Klik tombol "Tambah Gelombang" di kanan atas untuk membuka gelombang pendaftaran baru.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-background text-xs font-bold text-muted-foreground uppercase tracking-wider border-b border-border">
                                    <tr>
                                        <th className="px-6 py-4">Nama Gelombang</th>
                                        <th className="px-6 py-4">Periode Pendaftaran</th>
                                        <th className="px-6 py-4">Kuota Jurusan</th>
                                        <th className="px-6 py-4 text-center">Pendaftar</th>
                                        <th className="px-6 py-4 text-center">Status</th>
                                        <th className="px-6 py-4 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {waves.map((wave) => (
                                        <tr key={wave.id} className="hover:bg-background/60 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="font-extrabold text-foreground">{wave.name}</div>
                                            </td>
                                            <td className="px-6 py-4 text-xs text-muted-foreground whitespace-nowrap">
                                                <div className="flex items-center gap-1.5 font-medium text-foreground">
                                                    <FontAwesomeIcon icon={faCalendarDays} className="size-3 text-muted-foreground" />
                                                    <span>{formatDateIndo(wave.open_at)}</span>
                                                </div>
                                                <div className="mt-0.5 pl-4.5">s/d {formatDateIndo(wave.close_at)}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-wrap gap-1.5">
                                                    <span className="inline-flex items-center rounded-lg bg-background px-2.5 py-1 text-xs font-bold text-foreground border border-border">
                                                        DKV: {wave.quota_dkv}
                                                    </span>
                                                    <span className="inline-flex items-center rounded-lg bg-background px-2.5 py-1 text-xs font-bold text-foreground border border-border">
                                                        MPLB: {wave.quota_mplb}
                                                    </span>
                                                    <span className="inline-flex items-center rounded-lg bg-background px-2.5 py-1 text-xs font-bold text-foreground border border-border">
                                                        LPS: {wave.quota_lps}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center whitespace-nowrap">
                                                <span className="inline-flex items-center gap-1.5 rounded-lg bg-background px-3 py-1 text-xs font-bold text-foreground border border-border">
                                                    <FontAwesomeIcon icon={faUsers} className="size-3 text-muted-foreground" />
                                                    {wave.applicants_count}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center whitespace-nowrap">
                                                {wave.is_active ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D2F442]/20 px-3 py-1 text-xs font-bold text-foreground dark:text-[#D2F442] border border-[#D2F442]/40">
                                                        <span className="size-1.5 rounded-full bg-foreground dark:bg-[#D2F442]" />
                                                        Aktif
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground border border-border">
                                                        <span className="size-1.5 rounded-full bg-muted-foreground" />
                                                        Non-Aktif
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                <div className="inline-flex items-center gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleToggle(wave)}
                                                        title={wave.is_active ? 'Nonaktifkan Gelombang' : 'Aktifkan Gelombang'}
                                                        className={`rounded-xl p-2 transition-colors cursor-pointer ${
                                                            wave.is_active
                                                                ? 'text-[#D2F442] hover:bg-[#D2F442]/10'
                                                                : 'text-muted-foreground hover:bg-background hover:text-foreground'
                                                        }`}
                                                    >
                                                        <FontAwesomeIcon icon={wave.is_active ? faToggleOn : faToggleOff} className="size-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(wave)}
                                                        title="Edit Gelombang"
                                                        className="rounded-xl p-2 text-muted-foreground hover:bg-background hover:text-foreground transition-colors cursor-pointer"
                                                    >
                                                        <FontAwesomeIcon icon={faPenToSquare} className="size-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(wave)}
                                                        title="Hapus Gelombang"
                                                        className="rounded-xl p-2 text-muted-foreground hover:bg-[#FF6B4A]/10 hover:text-[#FF6B4A] transition-colors cursor-pointer"
                                                    >
                                                        <FontAwesomeIcon icon={faTrash} className="size-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Form Tambah / Edit Gelombang */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="sm:max-w-lg rounded-3xl border-border bg-card">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-black text-foreground">
                            {editingWave ? 'Edit Gelombang PPDB' : 'Tambah Gelombang Baru'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground">
                            Atur nama gelombang, kuota masing-masing jurusan, serta jadwal buka dan tutup pendaftaran.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                        <div>
                            <Label htmlFor="name" className="text-xs font-bold text-foreground">
                                Nama Gelombang <span className="text-[#FF6B4A]">*</span>
                            </Label>
                            <Input
                                id="name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="Contoh: Gelombang 1 TA 2026/2027"
                                className="mt-1 text-sm rounded-xl"
                            />
                            {errors.name && <p className="text-xs text-[#FF6B4A] mt-1">{errors.name}</p>}
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            <div>
                                <Label htmlFor="quota_dkv" className="text-xs font-bold text-foreground">Kuota DKV</Label>
                                <Input
                                    id="quota_dkv"
                                    type="number"
                                    min={0}
                                    value={data.quota_dkv}
                                    onChange={(e) => setData('quota_dkv', Number(e.target.value))}
                                    className="mt-1 text-sm rounded-xl"
                                />
                                {errors.quota_dkv && <p className="text-xs text-[#FF6B4A] mt-1">{errors.quota_dkv}</p>}
                            </div>
                            <div>
                                <Label htmlFor="quota_mplb" className="text-xs font-bold text-foreground">Kuota MPLB</Label>
                                <Input
                                    id="quota_mplb"
                                    type="number"
                                    min={0}
                                    value={data.quota_mplb}
                                    onChange={(e) => setData('quota_mplb', Number(e.target.value))}
                                    className="mt-1 text-sm rounded-xl"
                                />
                                {errors.quota_mplb && <p className="text-xs text-[#FF6B4A] mt-1">{errors.quota_mplb}</p>}
                            </div>
                            <div>
                                <Label htmlFor="quota_lps" className="text-xs font-bold text-foreground">Kuota LPS</Label>
                                <Input
                                    id="quota_lps"
                                    type="number"
                                    min={0}
                                    value={data.quota_lps}
                                    onChange={(e) => setData('quota_lps', Number(e.target.value))}
                                    className="mt-1 text-sm rounded-xl"
                                />
                                {errors.quota_lps && <p className="text-xs text-[#FF6B4A] mt-1">{errors.quota_lps}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <Label htmlFor="open_at" className="text-xs font-bold text-foreground">
                                    Tanggal Buka <span className="text-[#FF6B4A]">*</span>
                                </Label>
                                <Input
                                    id="open_at"
                                    type="datetime-local"
                                    value={data.open_at}
                                    onChange={(e) => setData('open_at', e.target.value)}
                                    className="mt-1 text-sm rounded-xl"
                                />
                                {errors.open_at && <p className="text-xs text-[#FF6B4A] mt-1">{errors.open_at}</p>}
                            </div>
                            <div>
                                <Label htmlFor="close_at" className="text-xs font-bold text-foreground">
                                    Tanggal Tutup <span className="text-[#FF6B4A]">*</span>
                                </Label>
                                <Input
                                    id="close_at"
                                    type="datetime-local"
                                    value={data.close_at}
                                    onChange={(e) => setData('close_at', e.target.value)}
                                    className="mt-1 text-sm rounded-xl"
                                />
                                {errors.close_at && <p className="text-xs text-[#FF6B4A] mt-1">{errors.close_at}</p>}
                            </div>
                        </div>

                        <DialogFooter className="pt-3 gap-2 sm:gap-0">
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="rounded-xl border border-border px-4 py-2 text-sm font-bold text-muted-foreground hover:bg-background transition-colors cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-xl bg-[#181A20] hover:bg-black px-5 py-2 text-sm font-extrabold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                            >
                                {processing ? 'Menyimpan...' : editingWave ? 'Simpan Perubahan' : 'Tambah Gelombang'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
