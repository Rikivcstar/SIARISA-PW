import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    faArrowLeft,
    faCheckCircle,
    faDownload,
    faTimesCircle,
    faUserCheck,
    faUserGraduate,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useSiarisaAlert } from '@/components/siarisa-alert';
import { formatDateIndo } from '@/lib/utils';

interface Document {
    id: number;
    type: string;
    original_name: string;
    status: string;
    rejection_notes: string | null;
    verified_at: string | null;
    verifier: { name: string } | null;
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
    status: string;
    rejection_notes: string | null;
    submitted_at: string | null;
    registered_at: string | null;
    wave: { id: number; name: string } | null;
    major_choice_1: { id: number; name: string; code: string } | null;
    major_choice_2: { id: number; name: string; code: string } | null;
    documents: Document[];
    student: { id: number; nis: string } | null;
}

interface Props {
    applicant: Applicant;
}

const DOC_LABEL: Record<string, string> = {
    kk: 'Kartu Keluarga',
    akta: 'Akta Kelahiran',
    ijazah_skl: 'Ijazah / SKL',
    foto: 'Pas Foto',
    surat_lainnya: 'Surat Lainnya',
};

const DOC_STATUS: Record<string, { label: string; cls: string }> = {
    pending: {
        label: 'Belum Diverifikasi',
        cls: 'bg-yellow-500/15 text-yellow-400',
    },
    accepted: { label: 'Diterima', cls: 'bg-green-500/15 text-green-400' },
    rejected: { label: 'Ditolak', cls: 'bg-red-500/15 text-red-400' },
};

const APP_STATUS: Record<string, { label: string; cls: string }> = {
    registered: { label: 'Terdaftar', cls: 'bg-blue-500/15 text-blue-400' },
    verified: {
        label: 'Menunggu Review',
        cls: 'bg-indigo-500/15 text-indigo-400',
    },
    revision_needed: {
        label: 'Perlu Revisi',
        cls: 'bg-orange-500/15 text-orange-400',
    },
    accepted: { label: 'Diterima', cls: 'bg-green-500/15 text-green-400' },
    rejected: { label: 'Ditolak', cls: 'bg-red-500/15 text-red-400' },
    re_registered: {
        label: 'Daftar Ulang',
        cls: 'bg-teal-500/15 text-teal-400',
    },
};

export default function PpdbAdminShow({ applicant }: Props) {
    const { confirm } = useSiarisaAlert();
    const [verifyingDoc, setVerifyingDoc] = useState<number | null>(null);
    const [rejNotes, setRejNotes] = useState('');

    const resultForm = useForm({ status: '', rejection_notes: '' });

    const verifyDoc = (docId: number, status: 'accepted' | 'rejected') => {
        if (status === 'rejected' && !rejNotes.trim()) {
            alert('Harap isi alasan penolakan dokumen.');
            return;
        }
        router.put(
            `/ppdb/admin/documents/${docId}/verify`,
            {
                status,
                rejection_notes: rejNotes,
            },
            {
                onSuccess: () => {
                    setVerifyingDoc(null);
                    setRejNotes('');
                },
            },
        );
    };

    const setResult = (status: string) => {
        const labels: Record<string, string> = {
            accepted: 'menerima',
            rejected: 'menolak',
            revision_needed: 'meminta revisi dari',
        };
        confirm(
            'Tetapkan Hasil Seleksi',
            `Yakin ingin ${labels[status]} pendaftar "${applicant.full_name}"?`,
            () => {
                router.put(`/ppdb/admin/${applicant.id}/result`, {
                    status,
                    rejection_notes: resultForm.data.rejection_notes,
                });
            },
        );
    };

    const st = APP_STATUS[applicant.status] ?? {
        label: applicant.status,
        cls: 'bg-muted text-foreground',
    };

    return (
        <>
            <Head title={`Detail Pendaftar – ${applicant.full_name}`} />
            <div className="flex min-h-screen w-full flex-col gap-6 bg-background p-4 md:p-6">
                {/* Back + Header */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                        <Link href="/ppdb/admin">
                            <Button variant="outline" size="sm">
                                <FontAwesomeIcon
                                    icon={faArrowLeft}
                                    className="mr-2 size-3.5"
                                />{' '}
                                Kembali
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-xl font-bold text-foreground">
                                {applicant.full_name}
                            </h1>
                            <div className="mt-1 flex items-center gap-2">
                                <span
                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${st.cls}`}
                                >
                                    {st.label}
                                </span>
                                {applicant.student && (
                                    <span className="text-xs font-medium text-teal-400">
                                        ✓ NIS: {applicant.student.nis}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                    <a href={`/ppdb/admin/${applicant.id}/proof`}>
                        <Button variant="outline" size="sm">
                            <FontAwesomeIcon
                                icon={faDownload}
                                className="mr-2 size-3.5"
                            />{' '}
                            Bukti Pendaftaran (PDF)
                        </Button>
                    </a>
                </div>

                <div className="grid grid-cols-3 gap-6">
                    {/* Biodata */}
                    <div className="col-span-2 space-y-6">
                        <Card className="border-border bg-card">
                            <CardHeader>
                                <CardTitle className="text-base">
                                    Biodata
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                                    {[
                                        ['NISN', applicant.nisn],
                                        ['Tempat Lahir', applicant.birth_place],
                                        [
                                            'Tanggal Lahir',
                                            applicant.birth_date
                                                ? formatDateIndo(
                                                      applicant.birth_date,
                                                  )
                                                : null,
                                        ],
                                        [
                                            'Jenis Kelamin',
                                            applicant.gender === 'male'
                                                ? 'Laki-laki'
                                                : applicant.gender === 'female'
                                                  ? 'Perempuan'
                                                  : null,
                                        ],
                                        ['Agama', applicant.religion],
                                        ['Telepon', applicant.phone],
                                        [
                                            'Nama Orang Tua',
                                            applicant.parent_name,
                                        ],
                                        [
                                            'HP Orang Tua',
                                            applicant.parent_phone,
                                        ],
                                        [
                                            'Asal Sekolah',
                                            applicant.origin_school,
                                        ],
                                        [
                                            'Tahun Lulus',
                                            applicant.graduation_year?.toString(),
                                        ],
                                        [
                                            'Pilihan 1',
                                            applicant.major_choice_1?.name,
                                        ],
                                        [
                                            'Pilihan 2',
                                            applicant.major_choice_2?.name,
                                        ],
                                    ].map(([label, val]) => (
                                        <div key={label as string}>
                                            <dt className="text-xs text-muted-foreground">
                                                {label}
                                            </dt>
                                            <dd className="mt-0.5 font-medium text-foreground">
                                                {val ?? '-'}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                                {applicant.address && (
                                    <div className="mt-3">
                                        <dt className="text-xs text-muted-foreground">
                                            Alamat
                                        </dt>
                                        <dd className="mt-0.5 text-sm text-foreground">
                                            {applicant.address}
                                        </dd>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Documents */}
                        <Card className="border-border bg-card">
                            <CardHeader>
                                <CardTitle className="text-base">
                                    Dokumen Berkas
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {applicant.documents.length === 0 && (
                                    <p className="text-sm text-muted-foreground">
                                        Belum ada dokumen yang diunggah.
                                    </p>
                                )}
                                {applicant.documents.map((doc) => {
                                    const ds = DOC_STATUS[doc.status] ?? {
                                        label: doc.status,
                                        cls: 'bg-muted text-foreground',
                                    };
                                    const isVerifying = verifyingDoc === doc.id;
                                    return (
                                        <div
                                            key={doc.id}
                                            className="rounded-lg border border-border p-4"
                                        >
                                            <div className="flex items-start justify-between gap-4">
                                                <div>
                                                    <p className="text-sm font-medium text-foreground">
                                                        {DOC_LABEL[doc.type] ??
                                                            doc.type}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {doc.original_name}
                                                    </p>
                                                    <span
                                                        className={`mt-1.5 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${ds.cls}`}
                                                    >
                                                        {ds.label}
                                                    </span>
                                                    {doc.rejection_notes && (
                                                        <p className="mt-1 text-xs text-red-400">
                                                            Catatan:{' '}
                                                            {
                                                                doc.rejection_notes
                                                            }
                                                        </p>
                                                    )}
                                                    {doc.verifier && (
                                                        <p className="mt-1 text-xs text-muted-foreground">
                                                            Diverifikasi oleh{' '}
                                                            {doc.verifier.name}{' '}
                                                            ·{' '}
                                                            {formatDateIndo(
                                                                doc.verified_at!,
                                                            )}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="flex gap-2">
                                                    <a
                                                        href={`/ppdb/apply/documents/${doc.id}/download`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="h-8 px-2.5"
                                                        >
                                                            <FontAwesomeIcon
                                                                icon={
                                                                    faDownload
                                                                }
                                                                className="size-3.5"
                                                            />
                                                        </Button>
                                                    </a>
                                                    {doc.status !==
                                                        'accepted' && (
                                                        <Button
                                                            size="sm"
                                                            onClick={() => {
                                                                setVerifyingDoc(
                                                                    isVerifying
                                                                        ? null
                                                                        : doc.id,
                                                                );
                                                                setRejNotes('');
                                                            }}
                                                            className="h-8 bg-[#D2F442] px-2.5 font-semibold text-[#181A20] hover:bg-[#c4e83a]"
                                                        >
                                                            <FontAwesomeIcon
                                                                icon={
                                                                    faUserCheck
                                                                }
                                                                className="mr-1 size-3.5"
                                                            />{' '}
                                                            Verifikasi
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                            {isVerifying && (
                                                <div className="mt-3 space-y-3 border-t border-border pt-3">
                                                    <div>
                                                        <Label className="text-xs">
                                                            Catatan Penolakan
                                                            (jika ditolak)
                                                        </Label>
                                                        <textarea
                                                            value={rejNotes}
                                                            onChange={(e) =>
                                                                setRejNotes(
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            rows={2}
                                                            placeholder="Isi alasan jika dokumen ditolak..."
                                                            className="mt-1 flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                                        />
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Button
                                                            size="sm"
                                                            onClick={() =>
                                                                verifyDoc(
                                                                    doc.id,
                                                                    'accepted',
                                                                )
                                                            }
                                                            className="h-8 bg-green-600 text-white hover:bg-green-700"
                                                        >
                                                            <FontAwesomeIcon
                                                                icon={
                                                                    faCheckCircle
                                                                }
                                                                className="mr-1.5 size-3.5"
                                                            />{' '}
                                                            Terima
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            onClick={() =>
                                                                verifyDoc(
                                                                    doc.id,
                                                                    'rejected',
                                                                )
                                                            }
                                                            className="h-8 bg-red-600 text-white hover:bg-red-700"
                                                        >
                                                            <FontAwesomeIcon
                                                                icon={
                                                                    faTimesCircle
                                                                }
                                                                className="mr-1.5 size-3.5"
                                                            />{' '}
                                                            Tolak
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Actions Panel */}
                    <div className="space-y-4">
                        <Card className="border-border bg-card">
                            <CardHeader>
                                <CardTitle className="text-base">
                                    Tindakan Seleksi
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {applicant.status === 're_registered' ? (
                                    <div className="py-4 text-center">
                                        <FontAwesomeIcon
                                            icon={faUserGraduate}
                                            className="mb-2 size-10 text-teal-400"
                                        />
                                        <p className="text-sm font-semibold text-teal-400">
                                            Sudah Daftar Ulang
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Telah dikonversi menjadi siswa.
                                        </p>
                                    </div>
                                ) : (
                                    <>
                                        {applicant.status !== 'registered' && (
                                            <>
                                                {applicant.status !==
                                                    'accepted' &&
                                                    applicant.status !==
                                                        're_registered' && (
                                                        <Button
                                                            className="w-full bg-green-600 font-semibold text-white hover:bg-green-700"
                                                            onClick={() =>
                                                                setResult(
                                                                    'accepted',
                                                                )
                                                            }
                                                        >
                                                            <FontAwesomeIcon
                                                                icon={
                                                                    faCheckCircle
                                                                }
                                                                className="mr-2 size-4"
                                                            />{' '}
                                                            Terima Pendaftar
                                                        </Button>
                                                    )}

                                                {applicant.status !==
                                                    'rejected' &&
                                                    applicant.status !==
                                                        're_registered' && (
                                                        <>
                                                            <Button
                                                                className="w-full bg-orange-500 font-semibold text-white hover:bg-orange-600"
                                                                onClick={() =>
                                                                    setResult(
                                                                        'revision_needed',
                                                                    )
                                                                }
                                                            >
                                                                Minta Revisi
                                                            </Button>
                                                            <Button
                                                                className="w-full bg-red-600 font-semibold text-white hover:bg-red-700"
                                                                onClick={() =>
                                                                    setResult(
                                                                        'rejected',
                                                                    )
                                                                }
                                                            >
                                                                <FontAwesomeIcon
                                                                    icon={
                                                                        faTimesCircle
                                                                    }
                                                                    className="mr-2 size-4"
                                                                />{' '}
                                                                Tolak Pendaftar
                                                            </Button>
                                                        </>
                                                    )}

                                                {applicant.status ===
                                                    'accepted' &&
                                                    !applicant.student && (
                                                        <div className="border-t border-border pt-3">
                                                            <p className="text-center text-xs text-muted-foreground">
                                                                Calon siswa akan
                                                                melakukan daftar
                                                                ulang secara
                                                                mandiri melalui
                                                                portal PPDB.
                                                            </p>
                                                        </div>
                                                    )}
                                            </>
                                        )}

                                        {applicant.status === 'registered' && (
                                            <p className="py-4 text-center text-sm text-muted-foreground">
                                                Pendaftar belum mengisi formulir
                                                lengkap.
                                            </p>
                                        )}
                                    </>
                                )}

                                {/* Rejection notes input for result form */}
                                {['rejected', 'revision_needed'].includes(
                                    resultForm.data.status,
                                ) && (
                                    <div>
                                        <Label className="text-xs">
                                            Catatan (Wajib)
                                        </Label>
                                        <textarea
                                            value={
                                                resultForm.data.rejection_notes
                                            }
                                            onChange={(e) =>
                                                resultForm.setData(
                                                    'rejection_notes',
                                                    e.target.value,
                                                )
                                            }
                                            rows={3}
                                            className="mt-1 flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                            placeholder="Alasan penolakan / catatan revisi..."
                                        />
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Info Gelombang */}
                        <Card className="border-border bg-card">
                            <CardContent className="space-y-2 p-4 text-sm">
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        Gelombang
                                    </p>
                                    <p className="font-medium text-foreground">
                                        {applicant.wave?.name ?? '-'}
                                    </p>
                                </div>
                                {applicant.submitted_at && (
                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            Tanggal Submit
                                        </p>
                                        <p className="font-medium text-foreground">
                                            {formatDateIndo(
                                                applicant.submitted_at,
                                            )}
                                        </p>
                                    </div>
                                )}
                                {applicant.registered_at && (
                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            Tanggal Daftar Ulang
                                        </p>
                                        <p className="font-medium text-teal-400">
                                            {formatDateIndo(
                                                applicant.registered_at,
                                            )}
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}
