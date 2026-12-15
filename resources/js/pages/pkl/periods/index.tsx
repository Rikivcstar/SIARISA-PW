import { Head, router, useForm } from '@inertiajs/react';
import { faCalendarDays, faCirclePlus, faClock, faPenToSquare, faPlus, faTrash, faUsers } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState, type FormEvent } from 'react';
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

interface AcademicYear {
    id: number;
    name: string;
    start_date: string;
    end_date: string;
    is_active: boolean;
}

interface PeriodStage {
    id: number;
    name: string;
    starts_on: string;
    ends_on: string;
    applications_count: number;
    quotas: StageQuota[];
}

interface StageQuota {
    id: number;
    industry_id: number;
    industry_name: string;
    major_id: number;
    major_name: string;
    quota: number;
    occupied: number;
}

interface PklPeriod {
    id: number;
    name: string;
    status: 'draft' | 'open' | 'closed';
    academic_year_id: number;
    academic_year: AcademicYear;
    stages: PeriodStage[];
}

interface Props {
    periods: PklPeriod[];
    academicYears: AcademicYear[];
    canManage: boolean;
    industries: { id: number; name: string }[];
    majors: { id: number; name: string; code: string }[];
}

const dateLabel = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric',
});

const statusLabel: Record<PklPeriod['status'], string> = {
    draft: 'Draft',
    open: 'Dibuka',
    closed: 'Ditutup',
};

export default function PklPeriodsIndex({ periods, academicYears, canManage, industries, majors }: Props) {
    const alert = useSiarisaAlert();
    const [periodModalOpen, setPeriodModalOpen] = useState(false);
    const [stageModalOpen, setStageModalOpen] = useState(false);
    const [editingPeriod, setEditingPeriod] = useState<PklPeriod | null>(null);
    const [selectedPeriod, setSelectedPeriod] = useState<PklPeriod | null>(null);
    const [editingStage, setEditingStage] = useState<PeriodStage | null>(null);
    const [quotaModalOpen, setQuotaModalOpen] = useState(false);
    const periodForm = useForm({ academic_year_id: '', name: '', status: 'draft' as PklPeriod['status'] });
    const stageForm = useForm({ name: '', starts_on: '', ends_on: '' });
    const quotaForm = useForm({ industry_id: '', major_id: '', quota: '1' });

    const yearsWithoutPeriod = academicYears.filter((year) => !periods.some((period) => period.academic_year_id === year.id));

    const openCreatePeriod = () => {
        setEditingPeriod(null);
        periodForm.reset();
        periodForm.clearErrors();
        periodForm.setData({ academic_year_id: String(yearsWithoutPeriod[0]?.id ?? ''), name: '', status: 'draft' });
        setPeriodModalOpen(true);
    };

    const openEditPeriod = (period: PklPeriod) => {
        setEditingPeriod(period);
        periodForm.clearErrors();
        periodForm.setData({ academic_year_id: String(period.academic_year_id), name: period.name, status: period.status });
        setPeriodModalOpen(true);
    };

    const submitPeriod = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const onSuccess = () => setPeriodModalOpen(false);
        if (editingPeriod) {
            periodForm.put(`/pkl/periods/${editingPeriod.id}`, { onSuccess });
        } else {
            periodForm.post('/pkl/periods', { onSuccess });
        }
    };

    const openCreateStage = (period: PklPeriod) => {
        setSelectedPeriod(period);
        setEditingStage(null);
        stageForm.reset();
        stageForm.clearErrors();
        setStageModalOpen(true);
    };

    const openEditStage = (period: PklPeriod, stage: PeriodStage) => {
        setSelectedPeriod(period);
        setEditingStage(stage);
        stageForm.clearErrors();
        stageForm.setData({ name: stage.name, starts_on: stage.starts_on, ends_on: stage.ends_on });
        setStageModalOpen(true);
    };

    const openQuotaManager = (period: PklPeriod, stage: PeriodStage) => {
        setSelectedPeriod(period);
        setSelectedQuotaStage(stage);
        quotaForm.reset();
        quotaForm.clearErrors();
        quotaForm.setData({ industry_id: String(industries[0]?.id ?? ''), major_id: String(majors[0]?.id ?? ''), quota: '1' });
        setQuotaModalOpen(true);
    };

    const [selectedQuotaStage, setSelectedQuotaStage] = useState<PeriodStage | null>(null);

    const submitQuota = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!selectedPeriod || !selectedQuotaStage) return;
        quotaForm.post(`/pkl/periods/${selectedPeriod.id}/stages/${selectedQuotaStage.id}/quotas`, {
            onSuccess: () => setQuotaModalOpen(false),
        });
    };

    const submitStage = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!selectedPeriod) return;
        const onSuccess = () => setStageModalOpen(false);
        if (editingStage) {
            stageForm.put(`/pkl/periods/${selectedPeriod.id}/stages/${editingStage.id}`, { onSuccess });
        } else {
            stageForm.post(`/pkl/periods/${selectedPeriod.id}/stages`, { onSuccess });
        }
    };

    const deletePeriod = (period: PklPeriod) => alert.deleteConfirm(
        'Hapus Periode PKL?',
        `Periode ${period.name} hanya dapat dihapus setelah semua gelombangnya dihapus.`,
        () => router.delete(`/pkl/periods/${period.id}`),
    );

    const deleteStage = (period: PklPeriod, stage: PeriodStage) => alert.deleteConfirm(
        'Hapus Gelombang PKL?',
        `Gelombang ${stage.name} akan dihapus dari periode ${period.name}.`,
        () => router.delete(`/pkl/periods/${period.id}/stages/${stage.id}`),
    );

    return (
        <>
            <Head title="Periode & Gelombang PKL - SIARISA" />
            <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 p-4 md:p-8">
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-3">
                            <span className="flex size-11 items-center justify-center rounded-2xl bg-[#181A20] text-[#D2F442]"><FontAwesomeIcon icon={faCalendarDays} /></span>
                            <h1 className="text-2xl font-black tracking-tight">Periode & Gelombang PKL</h1>
                        </div>
                        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Atur satu periode PKL untuk setiap tahun ajaran dan jadwalkan gelombang siswa minimal dua bulan.</p>
                    </div>
                    {canManage && (
                        <button type="button" onClick={openCreatePeriod} disabled={yearsWithoutPeriod.length === 0} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#181A20] px-4 py-3 text-sm font-bold text-[#D2F442] shadow-sm transition hover:bg-[#292c33] disabled:cursor-not-allowed disabled:opacity-50">
                            <FontAwesomeIcon icon={faPlus} /> Buat Periode
                        </button>
                    )}
                </header>

                {periods.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
                        <FontAwesomeIcon icon={faCalendarDays} className="text-3xl text-muted-foreground/50" />
                        <h2 className="mt-4 text-lg font-bold">Belum ada periode PKL</h2>
                        <p className="mt-1 text-sm text-muted-foreground">Buat periode untuk tahun ajaran yang sudah tersedia.</p>
                    </div>
                ) : periods.map((period) => (
                    <section key={period.id} className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                        <div className="flex flex-col justify-between gap-4 border-b border-border bg-muted/30 p-5 sm:flex-row sm:items-center sm:p-6">
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-lg font-extrabold">{period.name}</h2>
                                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${period.status === 'open' ? 'bg-emerald-100 text-emerald-800' : period.status === 'closed' ? 'bg-slate-200 text-slate-700' : 'bg-amber-100 text-amber-800'}`}>{statusLabel[period.status]}</span>
                                </div>
                                <p className="mt-1 text-sm text-muted-foreground">Tahun ajaran {period.academic_year.name} · {dateLabel(period.academic_year.start_date)} – {dateLabel(period.academic_year.end_date)}</p>
                            </div>
                            {canManage && (
                                <div className="flex flex-wrap gap-2">
                                    <button type="button" onClick={() => openCreateStage(period)} disabled={period.status === 'closed'} className="inline-flex items-center gap-2 rounded-lg bg-[#D2F442] px-3 py-2 text-xs font-bold text-[#181A20] disabled:opacity-50"><FontAwesomeIcon icon={faCirclePlus} /> Tambah Gelombang</button>
                                    <button type="button" onClick={() => openEditPeriod(period)} className="rounded-lg border border-border px-3 py-2 text-xs font-bold hover:bg-muted"><FontAwesomeIcon icon={faPenToSquare} className="mr-1.5" />Kelola</button>
                                    <button type="button" onClick={() => deletePeriod(period)} className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50"><FontAwesomeIcon icon={faTrash} /></button>
                                </div>
                            )}
                        </div>

                        <div className="p-5 sm:p-6">
                            {period.stages.length === 0 ? (
                                <p className="rounded-xl bg-muted/40 px-4 py-5 text-center text-sm text-muted-foreground">Gelombang belum ditambahkan.</p>
                            ) : (
                                <div className="divide-y divide-border">
                                    {period.stages.map((stage, index) => (
                                        <article key={stage.id} className="flex flex-col justify-between gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
                                            <div className="flex items-start gap-3">
                                                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#D2F442]/35 text-xs font-black text-[#465613]">{String(index + 1).padStart(2, '0')}</span>
                                                <div>
                                                    <h3 className="text-sm font-bold">{stage.name}</h3>
                                                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><FontAwesomeIcon icon={faClock} />{dateLabel(stage.starts_on)} – {dateLabel(stage.ends_on)} <span className="ml-1 font-semibold text-foreground">· minimal 2 bulan</span></p>
                                                    {stage.quotas.length > 0 && (
                                                        <p className="mt-2 text-xs text-muted-foreground">
                                                            Kuota: {stage.quotas.map((quota) => `${quota.industry_name} · ${quota.major_name} ${quota.occupied}/${quota.quota}`).join('  |  ')}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                            {canManage && period.status !== 'closed' && (
                                                <div className="flex gap-2 pl-12 sm:pl-0">
                                                    <button type="button" onClick={() => openQuotaManager(period, stage)} className="rounded-lg border border-border px-3 py-2 text-xs font-semibold hover:bg-muted"><FontAwesomeIcon icon={faUsers} className="mr-1.5" />Atur kuota</button>
                                                    {stage.applications_count > 0 ? (
                                                        <span className="self-center text-xs text-muted-foreground">Dipakai {stage.applications_count} pengajuan</span>
                                                    ) : (
                                                        <>
                                                            <button type="button" onClick={() => openEditStage(period, stage)} className="rounded-lg border border-border px-3 py-2 text-xs font-semibold hover:bg-muted"><FontAwesomeIcon icon={faPenToSquare} className="mr-1.5" />Ubah jadwal</button>
                                                            <button type="button" onClick={() => deleteStage(period, stage)} className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50" aria-label={`Hapus ${stage.name}`}><FontAwesomeIcon icon={faTrash} /></button>
                                                        </>
                                                    )}
                                                </div>
                                            )}
                                        </article>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>
                ))}

                {canManage && yearsWithoutPeriod.length === 0 && academicYears.length > 0 && (
                    <p className="text-xs text-muted-foreground">Semua tahun ajaran yang tersedia sudah memiliki periode PKL.</p>
                )}
            </div>

            <Dialog open={periodModalOpen} onOpenChange={setPeriodModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingPeriod ? 'Kelola Periode PKL' : 'Buat Periode PKL'}</DialogTitle>
                        <DialogDescription>Satu tahun ajaran hanya dapat memiliki satu periode PKL.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitPeriod} className="space-y-4">
                        {!editingPeriod && (
                            <div className="space-y-2">
                                <Label htmlFor="academic_year_id">Tahun ajaran</Label>
                                <select id="academic_year_id" value={periodForm.data.academic_year_id} onChange={(event) => periodForm.setData('academic_year_id', event.target.value)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                                    <option value="">Pilih tahun ajaran</option>
                                    {yearsWithoutPeriod.map((year) => <option key={year.id} value={year.id}>{year.name}{year.is_active ? ' (Aktif)' : ''}</option>)}
                                </select>
                                {periodForm.errors.academic_year_id && <p className="text-xs text-destructive">{periodForm.errors.academic_year_id}</p>}
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="period_name">Nama periode</Label>
                            <Input id="period_name" value={periodForm.data.name} onChange={(event) => periodForm.setData('name', event.target.value)} placeholder="Contoh: Periode PKL 2026/2027" />
                            {periodForm.errors.name && <p className="text-xs text-destructive">{periodForm.errors.name}</p>}
                        </div>
                        {editingPeriod && (
                            <div className="space-y-2">
                                <Label htmlFor="period_status">Status</Label>
                                <select id="period_status" value={periodForm.data.status} onChange={(event) => periodForm.setData('status', event.target.value as PklPeriod['status'])} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                                    <option value="draft">Draft</option><option value="open">Dibuka</option><option value="closed">Ditutup</option>
                                </select>
                                {periodForm.errors.status && <p className="text-xs text-destructive">{periodForm.errors.status}</p>}
                            </div>
                        )}
                        <DialogFooter>
                            <button type="button" onClick={() => setPeriodModalOpen(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-semibold">Batal</button>
                            <button type="submit" disabled={periodForm.processing} className="rounded-lg bg-[#181A20] px-4 py-2 text-sm font-bold text-[#D2F442] disabled:opacity-50">Simpan</button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={quotaModalOpen} onOpenChange={setQuotaModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Atur Kuota DUDI</DialogTitle>
                        <DialogDescription>{selectedQuotaStage?.name} · Kuota berlaku untuk kombinasi mitra dan jurusan pada gelombang ini.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-2">
                        {selectedQuotaStage?.quotas.map((quota) => (
                            <div key={quota.id} className="flex items-center justify-between rounded-lg bg-muted/40 px-3 py-2 text-sm">
                                <span>{quota.industry_name} · {quota.major_name}</span>
                                <strong>{quota.occupied}/{quota.quota} terisi</strong>
                            </div>
                        ))}
                        {selectedQuotaStage?.quotas.length === 0 && <p className="text-sm text-muted-foreground">Belum ada kuota untuk gelombang ini.</p>}
                    </div>
                    <form onSubmit={submitQuota} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="quota_industry">Mitra DUDI</Label>
                                <select id="quota_industry" value={quotaForm.data.industry_id} onChange={(event) => quotaForm.setData('industry_id', event.target.value)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                                    {industries.map((industry) => <option key={industry.id} value={industry.id}>{industry.name}</option>)}
                                </select>
                                {quotaForm.errors.industry_id && <p className="text-xs text-destructive">{quotaForm.errors.industry_id}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="quota_major">Jurusan</Label>
                                <select id="quota_major" value={quotaForm.data.major_id} onChange={(event) => quotaForm.setData('major_id', event.target.value)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                                    {majors.map((major) => <option key={major.id} value={major.id}>{major.code} · {major.name}</option>)}
                                </select>
                                {quotaForm.errors.major_id && <p className="text-xs text-destructive">{quotaForm.errors.major_id}</p>}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="quota_count">Jumlah kebutuhan siswa</Label>
                            <Input id="quota_count" type="number" min="0" max="1000" value={quotaForm.data.quota} onChange={(event) => quotaForm.setData('quota', event.target.value)} />
                            {quotaForm.errors.quota && <p className="text-xs text-destructive">{quotaForm.errors.quota}</p>}
                        </div>
                        <DialogFooter>
                            <button type="button" onClick={() => setQuotaModalOpen(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-semibold">Tutup</button>
                            <button type="submit" disabled={quotaForm.processing || industries.length === 0 || majors.length === 0} className="rounded-lg bg-[#181A20] px-4 py-2 text-sm font-bold text-[#D2F442] disabled:opacity-50">Simpan Kuota</button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={stageModalOpen} onOpenChange={setStageModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingStage ? 'Ubah Gelombang PKL' : 'Tambah Gelombang PKL'}</DialogTitle>
                        <DialogDescription>{selectedPeriod?.name} · Setiap gelombang berlangsung minimal dua bulan dan tidak boleh bertumpang tindih.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitStage} className="space-y-4">
                        <div className="space-y-2"><Label htmlFor="stage_name">Nama gelombang</Label><Input id="stage_name" value={stageForm.data.name} onChange={(event) => stageForm.setData('name', event.target.value)} placeholder="Contoh: Gelombang 1" />{stageForm.errors.name && <p className="text-xs text-destructive">{stageForm.errors.name}</p>}</div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2"><Label htmlFor="starts_on">Tanggal mulai</Label><Input id="starts_on" type="date" value={stageForm.data.starts_on} onChange={(event) => stageForm.setData('starts_on', event.target.value)} />{stageForm.errors.starts_on && <p className="text-xs text-destructive">{stageForm.errors.starts_on}</p>}</div>
                            <div className="space-y-2"><Label htmlFor="ends_on">Tanggal selesai</Label><Input id="ends_on" type="date" value={stageForm.data.ends_on} onChange={(event) => stageForm.setData('ends_on', event.target.value)} />{stageForm.errors.ends_on && <p className="text-xs text-destructive">{stageForm.errors.ends_on}</p>}</div>
                        </div>
                        <DialogFooter>
                            <button type="button" onClick={() => setStageModalOpen(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-semibold">Batal</button>
                            <button type="submit" disabled={stageForm.processing} className="rounded-lg bg-[#181A20] px-4 py-2 text-sm font-bold text-[#D2F442] disabled:opacity-50">Simpan Gelombang</button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
