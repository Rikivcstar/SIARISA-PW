import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    faGraduationCap,
    faPenToSquare,
    faPlus,
    faTrash,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useState } from 'react';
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
import { useSiarisaAlert } from '@/components/siarisa-alert';

interface MajorItem {
    id: number;
    name: string;
    code: string;
    classrooms_count: number;
    students_count: number;
    stage_quotas_count: number;
}

interface Props {
    majors: MajorItem[];
}

export default function MasterMajorsIndex({ majors }: Props) {
    const { auth, errors } = usePage().props as {
        auth: { user: { roles?: string[] } };
        errors?: Record<string, string>;
    };
    const roles = auth.user.roles ?? [];
    const canEdit = roles.includes('admin') || roles.includes('headmaster');
    const isAdmin = roles.includes('admin');
    const alert = useSiarisaAlert();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingMajor, setEditingMajor] = useState<MajorItem | null>(null);
    const form = useForm({ name: '', code: '' });

    const openCreateModal = () => {
        setEditingMajor(null);
        form.clearErrors();
        form.setData({ name: '', code: '' });
        setIsModalOpen(true);
    };

    const openEditModal = (major: MajorItem) => {
        setEditingMajor(major);
        form.clearErrors();
        form.setData({ name: major.name, code: major.code });
        setIsModalOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (editingMajor) {
            form.put(`/master/majors/${editingMajor.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setIsModalOpen(false);
                    setEditingMajor(null);
                },
            });
            return;
        }

        form.post('/master/majors', {
            preserveScroll: true,
            onSuccess: () => {
                setIsModalOpen(false);
                form.reset();
            },
        });
    };

    const handleDelete = (major: MajorItem) => {
        alert.deleteConfirm(
            'Hapus Jurusan?',
            `Yakin ingin menghapus jurusan ${major.code} - ${major.name}? Jurusan yang masih dipakai tidak dapat dihapus.`,
            () => {
                router.delete(`/master/majors/${major.id}`, {
                    preserveScroll: true,
                });
            },
        );
    };

    return (
        <>
            <Head title="Master Jurusan - SIARISA" />

            <div className="flex w-full flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-2xl bg-[#181A20] text-[#D2F442]">
                                <FontAwesomeIcon
                                    icon={faGraduationCap}
                                    className="size-4"
                                />
                            </div>
                            <h1 className="text-2xl font-black tracking-tight text-foreground">
                                Data Jurusan
                            </h1>
                        </div>
                        <p className="mt-1 text-sm font-medium text-muted-foreground">
                            Kelola program keahlian yang digunakan pada data
                            siswa, kelas, PKL, dan PPDB.
                        </p>
                    </div>

                    {canEdit && (
                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-[#181A20] px-4 py-2.5 text-xs font-extrabold text-[#D2F442] shadow-xs transition-all hover:bg-[#202229] md:text-sm"
                        >
                            <FontAwesomeIcon
                                icon={faPlus}
                                className="size-3.5"
                            />
                            <span>Tambah Jurusan</span>
                        </button>
                    )}
                </div>

                {errors?.major && (
                    <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-bold text-rose-600 dark:text-rose-400">
                        {errors.major}
                    </div>
                )}

                <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-border bg-muted/40 text-[11px] font-black tracking-wider text-muted-foreground uppercase">
                                    <th className="px-6 py-4">Kode</th>
                                    <th className="px-6 py-4">Nama Jurusan</th>
                                    <th className="px-6 py-4 text-center">
                                        Kelas
                                    </th>
                                    <th className="px-6 py-4 text-center">
                                        Siswa
                                    </th>
                                    <th className="px-6 py-4 text-center">
                                        Kuota PKL
                                    </th>
                                    {(canEdit || isAdmin) && (
                                        <th className="px-6 py-4 text-right">
                                            Aksi
                                        </th>
                                    )}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border font-medium text-foreground">
                                {majors.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-6 py-12 text-center text-muted-foreground"
                                        >
                                            Belum ada data jurusan.
                                        </td>
                                    </tr>
                                ) : (
                                    majors.map((major) => (
                                        <tr
                                            key={major.id}
                                            className="transition-colors hover:bg-muted/30"
                                        >
                                            <td className="px-6 py-4">
                                                <span className="inline-flex rounded-lg bg-[#D2F442] px-2.5 py-1 text-xs font-black text-[#181A20]">
                                                    {major.code}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 font-extrabold text-foreground">
                                                {major.name}
                                            </td>
                                            <td className="px-6 py-4 text-center font-bold">
                                                {major.classrooms_count}
                                            </td>
                                            <td className="px-6 py-4 text-center font-bold">
                                                {major.students_count}
                                            </td>
                                            <td className="px-6 py-4 text-center font-bold">
                                                {major.stage_quotas_count}
                                            </td>
                                            {(canEdit || isAdmin) && (
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {canEdit && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    openEditModal(
                                                                        major,
                                                                    )
                                                                }
                                                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground transition-colors hover:bg-muted"
                                                            >
                                                                <FontAwesomeIcon
                                                                    icon={
                                                                        faPenToSquare
                                                                    }
                                                                    className="size-3"
                                                                />
                                                                <span>
                                                                    Ubah
                                                                </span>
                                                            </button>
                                                        )}
                                                        {isAdmin && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        major,
                                                                    )
                                                                }
                                                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-500 hover:text-white dark:text-rose-400"
                                                            >
                                                                <FontAwesomeIcon
                                                                    icon={
                                                                        faTrash
                                                                    }
                                                                    className="size-3"
                                                                />
                                                                <span>
                                                                    Hapus
                                                                </span>
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="rounded-3xl border border-border bg-card p-6 shadow-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-black text-foreground">
                            {editingMajor
                                ? 'Ubah Data Jurusan'
                                : 'Tambah Jurusan'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground">
                            Isi kode singkat dan nama lengkap program keahlian.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="mt-2 space-y-4">
                        <div>
                            <Label
                                htmlFor="major-code"
                                className="mb-1.5 block text-xs font-bold text-foreground"
                            >
                                Kode Jurusan
                            </Label>
                            <Input
                                id="major-code"
                                value={form.data.code}
                                onChange={(e) =>
                                    form.setData(
                                        'code',
                                        e.target.value.toUpperCase(),
                                    )
                                }
                                placeholder="Contoh: DKV"
                                maxLength={10}
                                className="rounded-xl"
                            />
                            {form.errors.code && (
                                <p className="mt-1 text-xs font-bold text-rose-500">
                                    {form.errors.code}
                                </p>
                            )}
                        </div>

                        <div>
                            <Label
                                htmlFor="major-name"
                                className="mb-1.5 block text-xs font-bold text-foreground"
                            >
                                Nama Jurusan
                            </Label>
                            <Input
                                id="major-name"
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                                placeholder="Contoh: Desain Komunikasi Visual"
                                maxLength={100}
                                className="rounded-xl"
                            />
                            {form.errors.name && (
                                <p className="mt-1 text-xs font-bold text-rose-500">
                                    {form.errors.name}
                                </p>
                            )}
                        </div>

                        <DialogFooter className="gap-2 pt-3 sm:gap-0">
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="cursor-pointer rounded-xl border border-border px-4 py-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-muted/40"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="cursor-pointer rounded-xl bg-[#181A20] px-5 py-2 text-xs font-extrabold text-[#D2F442] transition-colors hover:bg-[#202229] disabled:opacity-60"
                            >
                                {form.processing
                                    ? 'Menyimpan...'
                                    : editingMajor
                                      ? 'Simpan Perubahan'
                                      : 'Tambah Jurusan'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
