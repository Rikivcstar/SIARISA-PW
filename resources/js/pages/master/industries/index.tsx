import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    faBuilding,
    faEnvelope,
    faLocationDot,
    faMagnifyingGlass,
    faPenToSquare,
    faPhone,
    faPlus,
    faTrash,
    faUser,
    faUserTie,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useEffect, useState } from 'react';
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
interface SupervisorItem {
    id: number;
    user_id: number;
    industry_id: number;
    position: string | null;
    phone: string | null;
    user: {
        id: number;
        name: string;
        email: string;
    };
}

interface IndustryItem {
    id: number;
    name: string;
    address: string;
    city: string | null;
    latitude: number | null;
    longitude: number | null;
    radius_meters: number | null;
    phone: string | null;
    email: string | null;
    contact_person: string | null;
    contact_phone: string | null;
    is_active: boolean;
    pkl_applications_count?: number;
    supervisors_count?: number;
    supervisors?: SupervisorItem[];
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedIndustries {
    data: IndustryItem[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
}

interface Props {
    industries: PaginatedIndustries;
    filters: {
        search: string;
        status: string;
    };
}

export default function MasterIndustries({ industries, filters }: Props) {
    const { flash, auth } = usePage().props as {
        flash?: { success?: string; error?: string };
        auth: { user: { roles?: string[] } };
    };

    const isAdmin = auth.user.roles?.includes('admin');
    const alert = useSiarisaAlert();

    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingIndustry, setEditingIndustry] = useState<IndustryItem | null>(null);
    const [supervisorIndustryId, setSupervisorIndustryId] = useState<number | null>(null);
    const [editingSupervisor, setEditingSupervisor] = useState<SupervisorItem | null>(null);

    const activeSupervisorIndustry =
        industries.data.find((ind) => ind.id === supervisorIndustryId) ?? null;

    const supervisorForm = useForm({
        name: '',
        email: '',
        password: '',
        position: '',
        phone: '',
    });

    const openSupervisorModal = (industry: IndustryItem) => {
        setSupervisorIndustryId(industry.id);
        setEditingSupervisor(null);
        supervisorForm.clearErrors();
        supervisorForm.setData({
            name: '',
            email: '',
            password: '',
            position: '',
            phone: '',
        });
    };

    const startEditSupervisor = (sup: SupervisorItem) => {
        setEditingSupervisor(sup);
        supervisorForm.clearErrors();
        supervisorForm.setData({
            name: sup.user.name,
            email: sup.user.email,
            password: '',
            position: sup.position || '',
            phone: sup.phone || '',
        });
    };

    const cancelEditSupervisor = () => {
        setEditingSupervisor(null);
        supervisorForm.clearErrors();
        supervisorForm.reset();
    };

    const handleSupervisorSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeSupervisorIndustry) return;

        if (editingSupervisor) {
            supervisorForm.put(`/master/industry-supervisors/${editingSupervisor.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setEditingSupervisor(null);
                    supervisorForm.reset();
                },
            });
        } else {
            supervisorForm.post(`/master/industries/${activeSupervisorIndustry.id}/supervisors`, {
                preserveScroll: true,
                onSuccess: () => {
                    supervisorForm.reset();
                },
            });
        }
    };

    const handleDeleteSupervisor = (sup: SupervisorItem) => {
        alert.deleteConfirm(
            'Hapus Akun Pembimbing DUDI?',
            `Apakah Anda yakin ingin menghapus akun "${sup.user.name}"?`,
            () => {
                router.delete(`/master/industry-supervisors/${sup.id}`, {
                    preserveScroll: true,
                });
            },
        );
    };

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        address: '',
        city: '',
        latitude: '',
        longitude: '',
        radius_meters: '150',
        phone: '',
        email: '',
        contact_person: '',
        contact_phone: '',
        is_active: true,
    });

    const openCreateModal = () => {
        setEditingIndustry(null);
        reset();
        clearErrors();
        setData({
            name: '',
            address: '',
            city: '',
            latitude: '',
            longitude: '',
            radius_meters: '150',
            phone: '',
            email: '',
            contact_person: '',
            contact_phone: '',
            is_active: true,
        });
        setIsModalOpen(true);
    };

    const openEditModal = (industry: IndustryItem) => {
        setEditingIndustry(industry);
        clearErrors();
        setData({
            name: industry.name,
            address: industry.address,
            city: industry.city || '',
            latitude: industry.latitude !== null ? String(industry.latitude) : '',
            longitude: industry.longitude !== null ? String(industry.longitude) : '',
            radius_meters: industry.radius_meters !== null ? String(industry.radius_meters) : '150',
            phone: industry.phone || '',
            email: industry.email || '',
            contact_person: industry.contact_person || '',
            contact_phone: industry.contact_phone || '',
            is_active: Boolean(industry.is_active),
        });
        setIsModalOpen(true);
    };

    const fillCurrentLocation = () => {
        if (!navigator.geolocation) {
            alert.error('Tidak Didukung', 'Browser tidak mendukung Geolocation.');
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setData((prev) => ({
                    ...prev,
                    latitude: pos.coords.latitude.toFixed(7),
                    longitude: pos.coords.longitude.toFixed(7),
                }));
            },
            () => alert.error('Gagal Mengambil Lokasi', 'Pastikan izin lokasi browser diaktifkan.'),
            { enableHighAccuracy: true },
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingIndustry) {
            put(`/master/industries/${editingIndustry.id}`, {
                onSuccess: () => {
                    setIsModalOpen(false);
                    reset();
                },
            });
        } else {
            post('/master/industries', {
                onSuccess: () => {
                    setIsModalOpen(false);
                    reset();
                },
            });
        }
    };

    const handleDelete = (industry: IndustryItem) => {
        alert.deleteConfirm(
            'Hapus Data DUDI?',
            `Apakah Anda yakin ingin menghapus mitra "${industry.name}"? Data tidak dapat dikembalikan.`,
            () => {
                router.delete(`/master/industries/${industry.id}`, {
                    onSuccess: () => {
                        alert.success('Berhasil Dihapus!', `Data mitra "${industry.name}" telah dihapus.`);
                    },
                });
            },
        );
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/master/industries',
            { search: searchQuery, status: filters.status },
            { preserveState: true, replace: true }
        );
    };

    const handleStatusFilter = (status: string) => {
        router.get(
            '/master/industries',
            { search: searchQuery, status },
            { preserveState: true, replace: true }
        );
    };

    return (
        <>
            <Head title="Master DUDI / Industri Mitra - SIARISA" />

            <div className="flex flex-col gap-6 p-4 md:p-6 w-full bg-background min-h-screen">
                {/* Flash messages are shown via SiarisaAlert in useEffect */}

                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-2xl bg-[#181A20] text-white">
                                <FontAwesomeIcon icon={faBuilding} className="size-4" />
                            </div>
                            <h1 className="text-2xl font-black tracking-tight text-foreground">
                                DUDI / Industri Mitra
                            </h1>
                        </div>
                        <p className="text-xs md:text-sm text-muted-foreground mt-1.5">
                            Kelola data perusahaan mitra tempat Praktik Kerja Lapangan (PKL) siswa/i.
                        </p>
                    </div>

                    {isAdmin && (
                        <button
                            onClick={openCreateModal}
                            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#181A20] hover:bg-black px-5 py-3 text-sm font-extrabold text-white shadow-xs transition-colors cursor-pointer"
                        >
                            <FontAwesomeIcon icon={faPlus} className="text-[#D2F442]" />
                            <span>Tambah Industri Mitra</span>
                        </button>
                    )}
                </div>

                {/* Filter and Search Bar */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-card border border-border p-3 rounded-2xl shadow-xs">
                    {/* Status Tabs */}
                    <div className="flex items-center gap-1 bg-background p-1 rounded-xl">
                        <button
                            onClick={() => handleStatusFilter('all')}
                            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${filters.status === 'all' || !filters.status
                                ? 'bg-[#181A20] text-white shadow-xs'
                                : 'text-muted-foreground hover:text-foreground'
                                }`}
                        >
                            Semua ({industries.total})
                        </button>
                        <button
                            onClick={() => handleStatusFilter('active')}
                            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${filters.status === 'active'
                                ? 'bg-[#181A20] text-white shadow-xs'
                                : 'text-muted-foreground hover:text-foreground'
                                }`}
                        >
                            Aktif
                        </button>
                        <button
                            onClick={() => handleStatusFilter('inactive')}
                            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${filters.status === 'inactive'
                                ? 'bg-[#FF6B4A] text-white shadow-xs'
                                : 'text-muted-foreground hover:text-foreground'
                                }`}
                        >
                            Non-Aktif
                        </button>
                    </div>

                    {/* Search Input */}
                    <form onSubmit={handleSearch} className="relative flex-1 sm:max-w-xs">
                        <FontAwesomeIcon
                            icon={faMagnifyingGlass}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground"
                        />
                        <Input
                            type="text"
                            placeholder="Cari nama, kota, atau PIC..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 text-xs h-9 rounded-xl border-border bg-background"
                        />
                    </form>
                </div>

                {/* Data Table (Eduplex Clean Style) */}
                <div className="rounded-3xl border border-border bg-card shadow-xs overflow-hidden">
                    {industries.data.length === 0 ? (
                        <div className="p-12 text-center">
                            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-background text-muted-foreground mb-3">
                                <FontAwesomeIcon icon={faBuilding} className="size-5" />
                            </div>
                            <p className="text-sm font-bold text-foreground">
                                Data DUDI Tidak Ditemukan
                            </p>
                            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                                Belum ada data industri yang sesuai dengan kriteria pencarian Anda.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-background text-xs font-bold text-muted-foreground uppercase tracking-wider border-b border-border">
                                    <tr>
                                        <th className="px-6 py-4">Perusahaan & Alamat</th>
                                        <th className="px-6 py-4">Kota</th>
                                        <th className="px-6 py-4">Kontak / PIC</th>
                                        <th className="px-6 py-4 text-center">Status</th>
                                        <th className="px-6 py-4 text-center">Siswa PKL</th>
                                        {isAdmin && (
                                            <th className="px-6 py-4 text-right">Aksi</th>
                                        )}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {industries.data.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="hover:bg-background/60 transition-colors"
                                        >
                                            <td className="px-6 py-4 max-w-xs">
                                                <div className="font-extrabold text-foreground">
                                                    {item.name}
                                                </div>
                                                <div className="text-xs text-muted-foreground flex items-start gap-1.5 mt-1 line-clamp-2">
                                                    <FontAwesomeIcon icon={faLocationDot} className="size-3 shrink-0 mt-0.5 text-muted-foreground" />
                                                    <span>{item.address}</span>
                                                </div>
                                            </td>

                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="text-xs font-bold bg-background text-foreground px-3 py-1 rounded-lg">
                                                    {item.city || '-'}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4 text-xs">
                                                {item.contact_person ? (
                                                    <div className="flex items-center gap-1.5 font-bold text-foreground">
                                                        <FontAwesomeIcon icon={faUser} className="size-3 text-muted-foreground" />
                                                        <span>{item.contact_person}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-muted-foreground">-</span>
                                                )}

                                                {item.contact_phone && (
                                                    <div className="flex items-center gap-1.5 text-muted-foreground mt-0.5 font-medium">
                                                        <FontAwesomeIcon icon={faPhone} className="size-2.5 text-muted-foreground" />
                                                        <span>{item.contact_phone}</span>
                                                    </div>
                                                )}

                                                {item.email && (
                                                    <div className="flex items-center gap-1.5 text-muted-foreground mt-0.5 font-medium">
                                                        <FontAwesomeIcon icon={faEnvelope} className="size-2.5 text-muted-foreground" />
                                                        <span>{item.email}</span>
                                                    </div>
                                                )}
                                            </td>

                                            <td className="px-6 py-4 text-center whitespace-nowrap">
                                                {item.is_active ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D2F442]/20 px-3 py-1 text-xs font-bold text-foreground dark:text-[#D2F442] border border-[#D2F442]/40">
                                                        <span className="size-1.5 rounded-full bg-foreground dark:bg-[#D2F442]" />
                                                        Aktif
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF6B4A]/15 px-3 py-1 text-xs font-bold text-[#FF6B4A] border border-[#FF6B4A]/30">
                                                        <span className="size-1.5 rounded-full bg-[#FF6B4A]" />
                                                        Non-Aktif
                                                    </span>
                                                )}
                                            </td>

                                            <td className="px-6 py-4 text-center whitespace-nowrap">
                                                <span className="rounded-full bg-background px-3 py-1 text-xs font-black text-foreground">
                                                    {item.pkl_applications_count ?? 0}
                                                </span>
                                            </td>

                                            {isAdmin && (
                                                <td className="px-6 py-4 text-right whitespace-nowrap">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => openSupervisorModal(item)}
                                                            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-2.5 py-1.5 text-[11px] font-bold text-foreground hover:bg-[#181A20] hover:text-[#D2F442] transition-colors cursor-pointer"
                                                            title="Kelola Akun Pembimbing DUDI"
                                                        >
                                                            <FontAwesomeIcon icon={faUserTie} className="size-3" />
                                                            <span>Pembimbing ({item.supervisors_count ?? 0})</span>
                                                        </button>
                                                        <button
                                                            onClick={() => openEditModal(item)}
                                                            className="flex size-8 items-center justify-center rounded-xl text-muted-foreground hover:bg-background hover:text-foreground transition-colors cursor-pointer"
                                                            title="Edit Data"
                                                        >
                                                            <FontAwesomeIcon icon={faPenToSquare} className="size-3.5" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDelete(item)}
                                                            className="flex size-8 items-center justify-center rounded-xl text-muted-foreground hover:bg-[#FF6B4A]/10 hover:text-[#FF6B4A] transition-colors cursor-pointer"
                                                            title="Hapus Data"
                                                        >
                                                            <FontAwesomeIcon icon={faTrash} className="size-3.5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination */}
                    {industries.last_page > 1 && (
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border p-5">
                            <span className="text-xs text-muted-foreground">
                                Menampilkan {industries.from ?? 0} - {industries.to ?? 0} dari {industries.total} mitra
                            </span>
                            <div className="flex items-center gap-1">
                                {industries.links.map((link, i) => (
                                    <button
                                        key={i}
                                        disabled={!link.url}
                                        onClick={() => link.url && router.get(link.url, {}, { preserveState: true })}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                        className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-colors cursor-pointer ${link.active
                                            ? 'bg-[#181A20] text-white shadow-xs'
                                            : 'text-muted-foreground hover:bg-background disabled:opacity-30 disabled:cursor-not-allowed'
                                            }`}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Dialog Form Tambah / Edit DUDI */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="sm:max-w-xl rounded-3xl p-6">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-black text-foreground flex items-center gap-2.5">
                            <div className="flex size-8 items-center justify-center rounded-xl bg-[#181A20] text-white">
                                <FontAwesomeIcon icon={faBuilding} className="size-3.5" />
                            </div>
                            <span>{editingIndustry ? 'Edit Data DUDI Mitra' : 'Tambah DUDI Mitra Baru'}</span>
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground">
                            Isi detail informasi perusahaan tempat pelaksanaan Praktik Kerja Lapangan siswa.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4 py-2">
                        {/* Nama Perusahaan */}
                        <div>
                            <Label htmlFor="name" className="text-xs font-bold text-foreground">
                                Nama Perusahaan / Instansi <span className="text-[#FF6B4A]">*</span>
                            </Label>
                            <Input
                                id="name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="Contoh: PT Telkom Indonesia, Studio Desain XYZ"
                                className="mt-1 text-sm rounded-xl"

                            />
                            {errors.name && <p className="text-xs text-[#FF6B4A] mt-1">{errors.name}</p>}
                        </div>

                        {/* Alamat Lengkap */}
                        <div>
                            <Label htmlFor="address" className="text-xs font-bold text-foreground">
                                Alamat Lengkap <span className="text-[#FF6B4A]">*</span>
                            </Label>
                            <textarea
                                id="address"
                                value={data.address}
                                onChange={(e) => setData('address', e.target.value)}
                                rows={2}
                                placeholder="Jalan, RT/RW, Kelurahan, Kecamatan"
                                className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            />
                            {errors.address && <p className="text-xs text-[#FF6B4A] mt-1">{errors.address}</p>}
                        </div>

                        {/* Kota & Telepon */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <Label htmlFor="city" className="text-xs font-bold text-foreground">
                                    Kota / Kabupaten
                                </Label>
                                <Input
                                    id="city"
                                    value={data.city}
                                    onChange={(e) => setData('city', e.target.value)}
                                    placeholder="Contoh: Bogor, Jakarta Timur"
                                    className="mt-1 text-sm rounded-xl"
                                />
                                {errors.city && <p className="text-xs text-[#FF6B4A] mt-1">{errors.city}</p>}
                            </div>

                            <div>
                                <Label htmlFor="phone" className="text-xs font-bold text-foreground">
                                    Telepon Kantor
                                </Label>
                                <Input
                                    id="phone"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    placeholder="021-xxxxxxx"
                                    className="mt-1 text-sm rounded-xl"
                                />
                                {errors.phone && <p className="text-xs text-[#FF6B4A] mt-1">{errors.phone}</p>}
                            </div>
                        </div>

                        {/* Koordinat Geofencing Presensi */}
                        <div className="rounded-2xl border border-border bg-muted/30 p-3 space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-foreground">
                                    Koordinat Geofencing Absensi (Opsional)
                                </span>
                                <button
                                    type="button"
                                    onClick={fillCurrentLocation}
                                    className="text-[11px] font-bold text-emerald-600 dark:text-[#D2F442] hover:underline cursor-pointer"
                                >
                                    Ambil Lokasi Saya
                                </button>
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                                <div>
                                    <Label htmlFor="latitude" className="text-[11px] text-muted-foreground">Latitude</Label>
                                    <Input
                                        id="latitude"
                                        value={data.latitude}
                                        onChange={(e) => setData('latitude', e.target.value)}
                                        placeholder="-6.4892"
                                        className="mt-1 text-xs rounded-xl"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="longitude" className="text-[11px] text-muted-foreground">Longitude</Label>
                                    <Input
                                        id="longitude"
                                        value={data.longitude}
                                        onChange={(e) => setData('longitude', e.target.value)}
                                        placeholder="107.1234"
                                        className="mt-1 text-xs rounded-xl"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="radius_meters" className="text-[11px] text-muted-foreground">Radius (m)</Label>
                                    <Input
                                        id="radius_meters"
                                        type="number"
                                        min={20}
                                        max={5000}
                                        value={data.radius_meters}
                                        onChange={(e) => setData('radius_meters', e.target.value)}
                                        className="mt-1 text-xs rounded-xl"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* PIC & No HP */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <Label htmlFor="contact_person" className="text-xs font-bold text-foreground">
                                    Kontak Person (PIC / HRD)
                                </Label>
                                <Input
                                    id="contact_person"
                                    value={data.contact_person}
                                    onChange={(e) => setData('contact_person', e.target.value)}
                                    placeholder="Nama PIC perusahaan"
                                    className="mt-1 text-sm rounded-xl"
                                />
                                {errors.contact_person && <p className="text-xs text-[#FF6B4A] mt-1">{errors.contact_person}</p>}
                            </div>

                            <div>
                                <Label htmlFor="contact_phone" className="text-xs font-bold text-foreground">
                                    No. HP / WhatsApp PIC
                                </Label>
                                <Input
                                    id="contact_phone"
                                    value={data.contact_phone}
                                    onChange={(e) => setData('contact_phone', e.target.value)}
                                    placeholder="08xxxxxxxxxx"
                                    className="mt-1 text-sm rounded-xl"
                                />
                                {errors.contact_phone && <p className="text-xs text-[#FF6B4A] mt-1">{errors.contact_phone}</p>}
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <Label htmlFor="email" className="text-xs font-bold text-foreground">
                                Email Perusahaan
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="hrd@perusahaan.co.id"
                                className="mt-1 text-sm rounded-xl"
                            />
                            {errors.email && <p className="text-xs text-[#FF6B4A] mt-1">{errors.email}</p>}
                        </div>

                        {/* Status Kerjasama */}
                        <div className="flex items-center gap-2 pt-1">
                            <input
                                id="is_active"
                                type="checkbox"
                                checked={data.is_active}
                                onChange={(e) => setData('is_active', e.target.checked)}
                                className="size-4 rounded border-gray-300 text-foreground focus:ring-[#181A20] cursor-pointer"
                            />
                            <Label htmlFor="is_active" className="text-xs font-bold text-foreground cursor-pointer">
                                Status Kerjasama Aktif (dapat dipilih siswa untuk penempatan PKL)
                            </Label>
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
                                {processing ? 'Menyimpan...' : editingIndustry ? 'Simpan Perubahan' : 'Tambah Mitra'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* MODAL KELOLA AKUN PEMBIMBING DUDI */}
            <Dialog
                open={supervisorIndustryId !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setSupervisorIndustryId(null);
                        setEditingSupervisor(null);
                        supervisorForm.reset();
                    }
                }}
            >
                <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-card p-6 border border-border shadow-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-black text-foreground">
                            Kelola Akun Pembimbing DUDI
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                            {activeSupervisorIndustry?.name} — Buat atau kelola akun login untuk pembimbing lapangan industri.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-5 mt-2">
                        {/* Daftar Akun Pembimbing */}
                        <div className="space-y-2">
                            <h3 className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                                Daftar Pembimbing Terdaftar ({activeSupervisorIndustry?.supervisors?.length ?? 0})
                            </h3>
                            {!activeSupervisorIndustry?.supervisors || activeSupervisorIndustry.supervisors.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                                    Belum ada akun pembimbing DUDI untuk industri ini.
                                </div>
                            ) : (
                                <div className="divide-y divide-border rounded-2xl border border-border bg-background overflow-hidden">
                                    {activeSupervisorIndustry.supervisors.map((sup) => (
                                        <div key={sup.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                            <div className="text-xs">
                                                <div className="font-extrabold text-foreground">
                                                    {sup.user.name}
                                                    {sup.position && (
                                                        <span className="ml-2 font-semibold text-muted-foreground">({sup.position})</span>
                                                    )}
                                                </div>
                                                <div className="text-[11px] text-muted-foreground mt-0.5">
                                                    {sup.user.email} {sup.phone ? `• ${sup.phone}` : ''}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1.5 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => startEditSupervisor(sup)}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-[11px] font-bold text-foreground hover:bg-muted cursor-pointer"
                                                >
                                                    <FontAwesomeIcon icon={faPenToSquare} className="size-3" />
                                                    <span>Edit</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteSupervisor(sup)}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 px-2.5 py-1 text-[11px] font-bold text-rose-500 hover:bg-rose-500 hover:text-white cursor-pointer"
                                                >
                                                    <FontAwesomeIcon icon={faTrash} className="size-3" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Form Tambah / Edit Pembimbing */}
                        <form onSubmit={handleSupervisorSubmit} className="rounded-2xl border border-border bg-muted/30 p-4 space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xs font-black uppercase tracking-wider text-foreground">
                                    {editingSupervisor ? `Edit Akun: ${editingSupervisor.user.name}` : 'Tambah Akun Pembimbing Baru'}
                                </h3>
                                {editingSupervisor && (
                                    <button
                                        type="button"
                                        onClick={cancelEditSupervisor}
                                        className="text-[11px] font-bold text-muted-foreground hover:text-foreground cursor-pointer"
                                    >
                                        Batal Edit
                                    </button>
                                )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <Label htmlFor="sup_name" className="text-xs font-bold text-foreground">
                                        Nama Lengkap <span className="text-[#FF6B4A]">*</span>
                                    </Label>
                                    <Input
                                        id="sup_name"
                                        value={supervisorForm.data.name}
                                        onChange={(e) => supervisorForm.setData('name', e.target.value)}
                                        placeholder="Contoh: Hendra Wijaya"
                                        className="mt-1 rounded-xl border-border bg-background text-xs font-semibold"
                                        required
                                    />
                                    {supervisorForm.errors.name && (
                                        <p className="mt-1 text-[11px] font-bold text-[#FF6B4A]">{supervisorForm.errors.name}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="sup_email" className="text-xs font-bold text-foreground">
                                        Email Login <span className="text-[#FF6B4A]">*</span>
                                    </Label>
                                    <Input
                                        id="sup_email"
                                        type="email"
                                        value={supervisorForm.data.email}
                                        onChange={(e) => supervisorForm.setData('email', e.target.value)}
                                        placeholder="pembimbing@perusahaan.com"
                                        className="mt-1 rounded-xl border-border bg-background text-xs font-semibold"
                                        required
                                    />
                                    {supervisorForm.errors.email && (
                                        <p className="mt-1 text-[11px] font-bold text-[#FF6B4A]">{supervisorForm.errors.email}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="sup_position" className="text-xs font-bold text-foreground">
                                        Jabatan / Divisi
                                    </Label>
                                    <Input
                                        id="sup_position"
                                        value={supervisorForm.data.position}
                                        onChange={(e) => supervisorForm.setData('position', e.target.value)}
                                        placeholder="Contoh: HRD / Lead Engineer"
                                        className="mt-1 rounded-xl border-border bg-background text-xs font-semibold"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="sup_phone" className="text-xs font-bold text-foreground">
                                        No. Telepon / WA
                                    </Label>
                                    <Input
                                        id="sup_phone"
                                        value={supervisorForm.data.phone}
                                        onChange={(e) => supervisorForm.setData('phone', e.target.value)}
                                        placeholder="0812..."
                                        className="mt-1 rounded-xl border-border bg-background text-xs font-semibold"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <Label htmlFor="sup_password" className="text-xs font-bold text-foreground">
                                        Password {editingSupervisor ? '(Kosongkan jika tidak diubah)' : '(Opsional, default: password)'}
                                    </Label>
                                    <Input
                                        id="sup_password"
                                        type="password"
                                        value={supervisorForm.data.password}
                                        onChange={(e) => supervisorForm.setData('password', e.target.value)}
                                        placeholder="Minimal 8 karakter"
                                        className="mt-1 rounded-xl border-border bg-background text-xs font-semibold"
                                    />
                                    {supervisorForm.errors.password && (
                                        <p className="mt-1 text-[11px] font-bold text-[#FF6B4A]">{supervisorForm.errors.password}</p>
                                    )}
                                </div>
                            </div>

                            <div className="flex justify-end pt-1">
                                <button
                                    type="submit"
                                    disabled={supervisorForm.processing}
                                    className="rounded-xl bg-[#181A20] px-4 py-2 text-xs font-extrabold text-[#D2F442] hover:bg-[#202229] transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    {supervisorForm.processing
                                        ? 'Menyimpan...'
                                        : editingSupervisor
                                            ? 'Simpan Perubahan Akun'
                                            : 'Buat Akun Pembimbing'}
                                </button>
                            </div>
                        </form>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
