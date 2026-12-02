import { Head, router, useForm } from '@inertiajs/react';
import {
    faCheckCircle,
    faClipboardList,
    faDownload,
    faFileUpload,
    faInfoCircle,
    faPaperPlane,
    faTimesCircle,
    faTrash,
    faUser,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSiarisaAlert } from '@/components/siarisa-alert';
import { formatDateIndo } from '@/lib/utils';

interface Major  { id: number; name: string; code: string }
interface Wave   { id: number; name: string; quota_dkv: number; quota_mplb: number; quota_lps: number; open_at: string; close_at: string }
interface Document {
    id: number;
    type: string;
    original_name: string;
    status: string;
    rejection_notes: string | null;
}
interface Applicant {
    id: number;
    full_name: string;
    nisn: string | null;
    birth_place: string | null;
    birth_date: string | null;
    gender: string | null;
    religion: string | null;
    address: string | null;
    phone: string | null;
    parent_name: string | null;
    parent_phone: string | null;
    origin_school: string | null;
    graduation_year: number | null;
    major_choice_1_id: number | null;
    major_choice_2_id: number | null;
    status: string;
    rejection_notes: string | null;
    documents: Document[];
}

interface Props {
    applicant: Applicant | null;
    activeWave: Wave | null;
    majors: Major[];
}

const DOC_TYPES = [
    { value: 'kk',           label: 'Kartu Keluarga (KK)', required: true },
    { value: 'akta',         label: 'Akta Kelahiran',       required: true },
    { value: 'ijazah_skl',   label: 'Ijazah / SKL',         required: true },
    { value: 'foto',         label: 'Pas Foto',              required: true },
    { value: 'surat_lainnya', label: 'Surat Lainnya',       required: false },
];

const DOC_STATUS_CLS: Record<string, string> = {
    pending:  'text-yellow-400',
    accepted: 'text-green-400',
    rejected: 'text-red-400',
};
const DOC_STATUS_LABEL: Record<string, string> = {
    pending: 'Menunggu', accepted: 'Diterima', rejected: 'Ditolak',
};

const APP_STATUS_CLS: Record<string, string> = {
    registered: 'bg-blue-500/15 text-blue-400',
    verified: 'bg-indigo-500/15 text-indigo-400',
    revision_needed: 'bg-orange-500/15 text-orange-400',
    accepted: 'bg-green-500/15 text-green-400',
    rejected: 'bg-red-500/15 text-red-400',
    re_registered: 'bg-teal-500/15 text-teal-400',
};
const APP_STATUS_LABEL: Record<string, string> = {
    registered: 'Terdaftar', verified: 'Menunggu Verifikasi',
    revision_needed: 'Perlu Revisi', accepted: 'Diterima',
    rejected: 'Ditolak', re_registered: 'Daftar Ulang Selesai',
};

export default function PpdbApplyIndex({ applicant, activeWave, majors }: Props) {
    const { confirm, deleteConfirm } = useSiarisaAlert();
    const [activeTab, setActiveTab] = useState<'biodata' | 'documents'>('biodata');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploadType, setUploadType] = useState('kk');

    const bioForm = useForm({
        full_name: applicant?.full_name ?? '',
        nisn: applicant?.nisn ?? '',
        birth_place: applicant?.birth_place ?? '',
        birth_date: applicant?.birth_date ?? '',
        gender: applicant?.gender ?? '',
        religion: applicant?.religion ?? '',
        address: applicant?.address ?? '',
        phone: applicant?.phone ?? '',
        parent_name: applicant?.parent_name ?? '',
        parent_phone: applicant?.parent_phone ?? '',
        origin_school: applicant?.origin_school ?? '',
        graduation_year: applicant?.graduation_year?.toString() ?? '',
        major_choice_1_id: applicant?.major_choice_1_id?.toString() ?? '',
        major_choice_2_id: applicant?.major_choice_2_id?.toString() ?? '',
    });

    const uploadForm = useForm<{ type: string; file: File | null }>({ type: 'kk', file: null });

    const saveBiodata = (e: React.FormEvent) => {
        e.preventDefault();
        bioForm.post('/ppdb/apply');
    };

    const uploadDoc = (type: string) => {
        if (!fileInputRef.current?.files?.[0]) return;
        uploadForm.setData({ type, file: fileInputRef.current.files[0] });
        uploadForm.post('/ppdb/apply/documents', {
            onSuccess: () => { if (fileInputRef.current) fileInputRef.current.value = ''; },
        });
    };

    const deleteDoc = (docId: number) => {
        deleteConfirm(
            'Hapus Dokumen',
            'Yakin ingin menghapus dokumen ini?',
            () => router.delete(`/ppdb/apply/documents/${docId}`),
        );
    };

    const submitApp = () => {
        confirm(
            'Submit Formulir',
            'Setelah disubmit, data tidak dapat diubah. Lanjutkan?',
            () => router.post('/ppdb/apply/submit'),
        );
    };

    if (!activeWave) {
        return (
            <>
                <Head title="Portal PPDB" />
                <div className="flex h-96 items-center justify-center p-6">
                    <Card className="border-border bg-card max-w-md w-full text-center">
                        <CardContent className="py-12">
                            <FontAwesomeIcon icon={faInfoCircle} className="size-12 text-muted-foreground mb-4" />
                            <h2 className="text-lg font-semibold text-foreground mb-2">Pendaftaran Belum Dibuka</h2>
                            <p className="text-sm text-muted-foreground">Saat ini tidak ada gelombang PPDB yang aktif. Silakan pantau informasi selanjutnya.</p>
                        </CardContent>
                    </Card>
                </div>
            </>
        );
    }

    const canEdit = !applicant || ['registered', 'revision_needed'].includes(applicant.status);
    const canSubmit = applicant && canEdit && applicant.documents.length >= 4;

    const getDocForType = (type: string) => applicant?.documents.find(d => d.type === type);

    return (
        <>
            <Head title="Formulir Pendaftaran PPDB" />
            <div className="flex flex-col gap-6 p-4 md:p-8 max-w-4xl mx-auto w-full bg-background min-h-screen">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                        <FontAwesomeIcon icon={faClipboardList} className="text-[#D2F442]" />
                        Formulir Pendaftaran PPDB
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">{activeWave.name}</p>
                </div>

                {/* Status Badge & Bukti Pendaftaran */}
                {applicant && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${APP_STATUS_CLS[applicant.status] ?? 'bg-muted text-foreground'}`}>
                                {APP_STATUS_LABEL[applicant.status] ?? applicant.status}
                            </span>
                            {applicant.rejection_notes && (
                                <span className="text-sm text-orange-400">Catatan: {applicant.rejection_notes}</span>
                            )}
                        </div>
                        <a
                            href="/ppdb/apply/proof"
                            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card hover:bg-muted px-3.5 py-2 text-xs font-bold text-foreground transition-colors"
                        >
                            <FontAwesomeIcon icon={faDownload} className="size-3.5 text-[#D2F442]" />
                            <span>Cetak Bukti Pendaftaran (PDF)</span>
                        </a>
                    </div>
                )}

                {/* Tabs */}
                <div className="flex gap-1 border-b border-border">
                    {(['biodata', 'documents'] as const).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-5 py-2.5 text-sm font-medium transition-colors border-b-2 ${activeTab === tab ? 'border-[#D2F442] text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                        >
                            {tab === 'biodata' ? (
                                <><FontAwesomeIcon icon={faUser} className="mr-2 size-3.5" />Biodata</>
                            ) : (
                                <><FontAwesomeIcon icon={faFileUpload} className="mr-2 size-3.5" />Dokumen</>
                            )}
                        </button>
                    ))}
                </div>

                {/* Biodata Form */}
                {activeTab === 'biodata' && (
                    <form onSubmit={saveBiodata}>
                        <Card className="border-border bg-card">
                            <CardContent className="p-6 space-y-5">
                                <div className="grid grid-cols-2 gap-5">
                                    <div className="col-span-2">
                                        <Label htmlFor="full_name">Nama Lengkap <span className="text-destructive">*</span></Label>
                                        <Input id="full_name" value={bioForm.data.full_name} onChange={e => bioForm.setData('full_name', e.target.value)} className="mt-1" disabled={!canEdit} />
                                        {bioForm.errors.full_name && <p className="text-xs text-destructive mt-1">{bioForm.errors.full_name}</p>}
                                    </div>
                                    <div>
                                        <Label htmlFor="nisn">NISN</Label>
                                        <Input id="nisn" value={bioForm.data.nisn} onChange={e => bioForm.setData('nisn', e.target.value)} className="mt-1" disabled={!canEdit} />
                                    </div>
                                    <div>
                                        <Label htmlFor="phone">No. HP</Label>
                                        <Input id="phone" value={bioForm.data.phone} onChange={e => bioForm.setData('phone', e.target.value)} className="mt-1" disabled={!canEdit} />
                                    </div>
                                    <div>
                                        <Label htmlFor="birth_place">Tempat Lahir</Label>
                                        <Input id="birth_place" value={bioForm.data.birth_place} onChange={e => bioForm.setData('birth_place', e.target.value)} className="mt-1" disabled={!canEdit} />
                                    </div>
                                    <div>
                                        <Label htmlFor="birth_date">Tanggal Lahir</Label>
                                        <Input id="birth_date" type="date" value={bioForm.data.birth_date} onChange={e => bioForm.setData('birth_date', e.target.value)} className="mt-1" disabled={!canEdit} />
                                    </div>
                                    <div>
                                        <Label htmlFor="gender">Jenis Kelamin</Label>
                                        <select id="gender" value={bioForm.data.gender} onChange={e => bioForm.setData('gender', e.target.value)} disabled={!canEdit}
                                            className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground disabled:opacity-60">
                                            <option value="">Pilih...</option>
                                            <option value="male">Laki-laki</option>
                                            <option value="female">Perempuan</option>
                                        </select>
                                    </div>
                                    <div>
                                        <Label htmlFor="religion">Agama</Label>
                                        <Input id="religion" value={bioForm.data.religion} onChange={e => bioForm.setData('religion', e.target.value)} className="mt-1" disabled={!canEdit} />
                                    </div>
                                    <div className="col-span-2">
                                        <Label htmlFor="address">Alamat Lengkap</Label>
                                        <textarea id="address" value={bioForm.data.address} onChange={e => bioForm.setData('address', e.target.value)} rows={3} className="mt-1 flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60" disabled={!canEdit} />
                                    </div>
                                    <div>
                                        <Label htmlFor="parent_name">Nama Orang Tua / Wali</Label>
                                        <Input id="parent_name" value={bioForm.data.parent_name} onChange={e => bioForm.setData('parent_name', e.target.value)} className="mt-1" disabled={!canEdit} />
                                    </div>
                                    <div>
                                        <Label htmlFor="parent_phone">HP Orang Tua / Wali</Label>
                                        <Input id="parent_phone" value={bioForm.data.parent_phone} onChange={e => bioForm.setData('parent_phone', e.target.value)} className="mt-1" disabled={!canEdit} />
                                    </div>
                                    <div>
                                        <Label htmlFor="origin_school">Asal Sekolah</Label>
                                        <Input id="origin_school" value={bioForm.data.origin_school} onChange={e => bioForm.setData('origin_school', e.target.value)} className="mt-1" disabled={!canEdit} />
                                    </div>
                                    <div>
                                        <Label htmlFor="graduation_year">Tahun Lulus</Label>
                                        <Input id="graduation_year" type="number" min={2000} max={2100} value={bioForm.data.graduation_year} onChange={e => bioForm.setData('graduation_year', e.target.value)} className="mt-1" disabled={!canEdit} />
                                    </div>
                                    <div>
                                        <Label htmlFor="major1">Pilihan Jurusan 1 <span className="text-destructive">*</span></Label>
                                        <select id="major1" value={bioForm.data.major_choice_1_id} onChange={e => bioForm.setData('major_choice_1_id', e.target.value)} disabled={!canEdit}
                                            className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground disabled:opacity-60">
                                            <option value="">Pilih Jurusan...</option>
                                            {majors.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <Label htmlFor="major2">Pilihan Jurusan 2</Label>
                                        <select id="major2" value={bioForm.data.major_choice_2_id} onChange={e => bioForm.setData('major_choice_2_id', e.target.value)} disabled={!canEdit}
                                            className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground disabled:opacity-60">
                                            <option value="">Pilih Jurusan...</option>
                                            {majors.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                                        </select>
                                    </div>
                                </div>

                                {canEdit && (
                                    <div className="flex gap-3 pt-2">
                                        <Button type="submit" disabled={bioForm.processing} className="bg-[#D2F442] text-[#181A20] hover:bg-[#c4e83a] font-semibold">
                                            {bioForm.processing ? 'Menyimpan...' : 'Simpan Biodata'}
                                        </Button>
                                        <Button type="button" variant="outline" onClick={() => setActiveTab('documents')}>
                                            Lanjut ke Dokumen →
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </form>
                )}

                {/* Documents Tab */}
                {activeTab === 'documents' && (
                    <div className="space-y-4">
                        {DOC_TYPES.map(docType => {
                            const existing = getDocForType(docType.value);
                            const ds = existing ? DOC_STATUS_CLS[existing.status] : 'text-muted-foreground';
                            return (
                                <Card key={docType.value} className="border-border bg-card">
                                    <CardContent className="p-4">
                                        <div className="flex items-center justify-between gap-4">
                                            <div>
                                                <p className="font-medium text-foreground text-sm">
                                                    {docType.label}
                                                    {docType.required && <span className="text-destructive ml-1">*</span>}
                                                </p>
                                                {existing ? (
                                                    <div className="mt-1">
                                                        <p className="text-xs text-muted-foreground">{existing.original_name}</p>
                                                        <span className={`text-xs font-semibold ${ds}`}>
                                                            {DOC_STATUS_LABEL[existing.status]}
                                                        </span>
                                                        {existing.rejection_notes && (
                                                            <p className="text-xs text-red-400 mt-0.5">Catatan: {existing.rejection_notes}</p>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <p className="text-xs text-muted-foreground mt-1">Belum diunggah</p>
                                                )}
                                            </div>
                                            {canEdit && (
                                                <div className="flex items-center gap-2">
                                                    {existing && (
                                                        <button onClick={() => deleteDoc(existing.id)} className="p-2 text-muted-foreground hover:text-destructive transition-colors">
                                                            <FontAwesomeIcon icon={faTrash} className="size-4" />
                                                        </button>
                                                    )}
                                                    <label className="cursor-pointer">
                                                        <span className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-border bg-muted hover:bg-muted/70 text-sm font-medium text-foreground transition-colors">
                                                            <FontAwesomeIcon icon={faFileUpload} className="size-3.5" />
                                                            {existing ? 'Ganti' : 'Unggah'}
                                                        </span>
                                                        <input
                                                            type="file"
                                                            accept=".pdf,.jpg,.jpeg,.png"
                                                            className="hidden"
                                                            onChange={e => {
                                                                const selectedFile = e.target.files?.[0];
                                                                if (selectedFile) {
                                                                    router.post('/ppdb/apply/documents', {
                                                                        type: docType.value,
                                                                        file: selectedFile,
                                                                    }, {
                                                                        forceFormData: true,
                                                                        preserveScroll: true,
                                                                    });
                                                                    e.target.value = '';
                                                                }
                                                            }}
                                                        />
                                                    </label>
                                                </div>
                                            )}
                                            {!canEdit && existing?.status === 'accepted' && (
                                                <FontAwesomeIcon icon={faCheckCircle} className="size-5 text-green-400" />
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}

                        {/* Submit Button */}
                        {canEdit && applicant && (
                            <div className="pt-2">
                                <Button
                                    onClick={submitApp}
                                    disabled={!canSubmit}
                                    className="bg-[#D2F442] text-[#181A20] hover:bg-[#c4e83a] font-semibold disabled:opacity-50"
                                >
                                    <FontAwesomeIcon icon={faPaperPlane} className="mr-2 size-4" />
                                    Submit Formulir untuk Verifikasi
                                </Button>
                                {!canSubmit && (
                                    <p className="text-xs text-muted-foreground mt-2">
                                        Pastikan semua dokumen wajib sudah diunggah sebelum submit.
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}
