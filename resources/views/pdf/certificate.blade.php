<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Sertifikat PKL - {{ $student->user->name }}</title>
    <style>
        @page {
            size: a4 landscape;
            margin: 0;
        }
        * {
            box-sizing: border-box;
        }
        body {
            font-family: 'Helvetica', 'DejaVu Sans', Arial, sans-serif;
            margin: 0;
            padding: 0;
            color: #1e293b;
            background-color: #ffffff;
        }

        /* Background Graphic Fixed (Berulang di Setiap Halaman tanpa Memecah Alur) */
        .bg-fixed {
            position: fixed;
            top: 0;
            left: 0;
            width: 297mm;
            height: 210mm;
            z-index: -1;
        }

        /* ─── HALAMAN 1: SERTIFIKAT UTAMA ─── */
        .page-1 {
            padding: 18mm 32mm 12mm 32mm;
            text-align: center;
            page-break-after: always;
        }

        /* Kop Sekolah (Ringkas & Bersih) */
        .cert-header {
            text-align: center;
            margin-bottom: 4mm;
        }
        .school-title {
            font-size: 11pt;
            font-weight: bold;
            color: {{ $certPrimaryColor ?? '#0A1F44' }};
            letter-spacing: 1.5px;
            text-transform: uppercase;
            margin: 0;
        }
        .school-sub {
            font-size: 7.5pt;
            color: #64748B;
            margin-top: 0.8mm;
            letter-spacing: 0.3px;
        }

        /* Judul Sertifikat (Serif Besar & Tegas) */
        .cert-title-block {
            text-align: center;
            margin: 3mm 0 2mm 0;
        }
        .cert-main-title {
            font-family: Georgia, 'DejaVu Serif', 'Times New Roman', serif;
            font-size: 34pt;
            font-weight: bold;
            letter-spacing: 4px;
            color: {{ $certPrimaryColor ?? '#0A1F44' }};
            text-transform: uppercase;
            margin: 0;
            line-height: 1.05;
        }
        .cert-number {
            font-size: 8.5pt;
            font-weight: bold;
            color: {{ $certAccentColor ?? '#2563EB' }};
            letter-spacing: 0.8px;
            margin-top: 1.5mm;
        }

        /* Data Siswa */
        .cert-body {
            text-align: center;
            margin-top: 3mm;
        }
        .given-to {
            font-size: 10pt;
            color: #334155;
            margin-bottom: 2.5mm;
            letter-spacing: 0.3px;
        }
        .student-name {
            font-family: 'Helvetica', 'DejaVu Sans', Arial, sans-serif;
            font-size: 21pt;
            font-weight: bold;
            color: {{ $certPrimaryColor ?? '#0A1F44' }};
            text-transform: uppercase;
            letter-spacing: 1px;
            margin: 0;
        }
        .name-divider {
            width: 72%;
            height: 1.5px;
            background-color: {{ $certPrimaryColor ?? '#0A1F44' }};
            margin: 2mm auto 3.5mm auto;
        }
        .student-details {
            font-size: 9pt;
            color: #475569;
            margin-bottom: 3.5mm;
        }

        /* Narasi Pelaksanaan PKL */
        .narrative {
            font-size: 9.5pt;
            line-height: 1.6;
            color: #1e293b;
            margin: 0 auto;
            width: 86%;
            text-align: center;
        }
        .industry-name-highlight {
            display: block;
            font-size: 13.5pt;
            font-weight: bold;
            color: {{ $certAccentColor ?? '#2563EB' }};
            text-transform: uppercase;
            letter-spacing: 0.6px;
            margin: 2mm 0 1.5mm 0;
        }
        .predicate-inline {
            display: inline-block;
            margin-top: 3mm;
            padding: 1.5mm 6mm;
            border: 1.2px solid {{ $certPrimaryColor ?? '#0A1F44' }};
            border-radius: 999px;
            font-size: 9pt;
            font-weight: bold;
            color: {{ $certPrimaryColor ?? '#0A1F44' }};
            background-color: #F8FAFC;
        }
        .predicate-inline span {
            color: {{ $certAccentColor ?? '#2563EB' }};
        }

        /* Tanda Tangan */
        .cert-footer {
            margin-top: 9mm;
            width: 100%;
        }
        .sign-table {
            width: 100%;
            border-collapse: collapse;
        }
        .sign-table td {
            width: 50%;
            text-align: center;
            vertical-align: top;
            font-size: 8.5pt;
        }
        .sign-title {
            font-weight: bold;
            color: #1e293b;
            margin-bottom: 16mm;
            line-height: 1.4;
        }
        .sign-name {
            display: inline-block;
            font-size: 9.5pt;
            font-weight: bold;
            color: {{ $certPrimaryColor ?? '#0A1F44' }};
            border-bottom: 1.2px solid {{ $certAccentColor ?? '#2563EB' }};
            padding: 0 5mm 0.8mm 5mm;
        }
        .sign-nip {
            font-size: 7.5pt;
            color: #64748B;
            margin-top: 1mm;
        }

        /* ─── HALAMAN 2: TRANSKRIP NILAI ─── */
        .page-2 {
            padding: 20mm 28mm 12mm 28mm;
        }
        .transcript-header {
            text-align: center;
            border-bottom: 1.5px solid #0A1F44;
            padding-bottom: 2mm;
            margin: 0 18mm 3mm 18mm;
        }
        .transcript-title {
            font-family: Georgia, 'DejaVu Serif', 'Times New Roman', serif;
            font-size: 13.5pt;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin: 0;
            color: #0A1F44;
        }
        .transcript-sub {
            font-size: 8pt;
            color: #2563EB;
            margin-top: 0.8mm;
            font-weight: bold;
        }

        /* Info Grid */
        .info-table {
            width: 100%;
            font-size: 8.5pt;
            margin-bottom: 3mm;
            border-collapse: collapse;
        }
        .info-table td {
            padding: 0.8mm 1.5mm;
            vertical-align: top;
        }
        .info-label {
            width: 18%;
            font-weight: bold;
            color: #475569;
        }
        .info-sep {
            width: 2%;
            text-align: center;
        }
        .info-val {
            width: 30%;
            font-weight: bold;
            color: #0A1F44;
        }

        /* Tabel Penilaian */
        .grade-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 8.5pt;
            margin-top: 1.5mm;
        }
        .grade-table th {
            background-color: #0A1F44;
            color: #ffffff;
            font-weight: bold;
            padding: 2.2mm 3mm;
            text-align: center;
            border: 1px solid #0A1F44;
            font-size: 8pt;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .grade-table td {
            border: 1px solid #cbd5e1;
            padding: 2.2mm 3mm;
            color: #1e293b;
            background-color: #ffffff;
        }
        .td-center {
            text-align: center;
        }
        .td-bold {
            font-weight: bold;
        }
        .bg-total {
            background-color: #e2e8f0 !important;
            font-weight: bold;
            color: #0A1F44;
        }

        /* Catatan Predikat */
        .predicate-legend {
            font-size: 7.5pt;
            color: #475569;
            margin-top: 2.5mm;
            line-height: 1.4;
        }
    </style>
</head>
<body>

    {{-- Background Graphic Fixed di Setiap Halaman --}}
    @if(!empty($bgBase64))
        <img src="{{ $bgBase64 }}" class="bg-fixed" alt="Background Frame" />
    @endif

    {{-- ═════════════════════════════════════════════════════════════════ --}}
    {{-- HALAMAN 1: SERTIFIKAT UTAMA (LANDSCAPE A4)                        --}}
    {{-- ═════════════════════════════════════════════════════════════════ --}}
    <div class="page-1">
        {{-- Kop Sekolah --}}
        <div class="cert-header">
            <h1 class="school-title">{{ $schoolName }}</h1>
            <div class="school-sub">{{ $schoolAddress }}@if(!empty($certSubtitle)) &bull; {{ $certSubtitle }}@endif</div>
        </div>

        {{-- Judul Sertifikat --}}
        <div class="cert-title-block">
            <h2 class="cert-main-title">{{ $certTitle ?? 'SERTIFIKAT' }}</h2>
            <div class="cert-number">Nomor: {{ $grade->certificate_number ?? '-' }}</div>
        </div>

        {{-- Data Siswa Penerima --}}
        <div class="cert-body">
            <div class="given-to">{{ $certGivenToText ?? 'diberikan kepada:' }}</div>
            <div class="student-name">{{ $student->user->name }}</div>
            <div class="name-divider"></div>

            <div class="student-details">
                NIS: <strong>{{ $student->nis }}</strong> &bull;
                Kompetensi Keahlian: <strong>{{ $student->major?->name ?? 'Kejuruan' }} ({{ $student->major?->code ?? '-' }})</strong> &bull;
                Kelas: <strong>{{ $student->classroom?->name ?? '-' }}</strong>
            </div>

            {{-- Narasi Pelaksanaan PKL --}}
            <div class="narrative">
                {{ $certNarrativePrefix ?? 'Atas penyelesaian seluruh rangkaian kegiatan Praktik Kerja Lapangan (PKL) di:' }}
                <span class="industry-name-highlight">{{ $application->industry->name }}</span>
                Bertempat di {{ $application->industry->address }}, {{ $application->industry->city ?? 'Bogor' }}<br>
                Pada periode <strong>{{ \Carbon\Carbon::parse($application->start_date)->translatedFormat('d F Y') }}</strong>
                s/d <strong>{{ \Carbon\Carbon::parse($application->end_date)->translatedFormat('d F Y') }}</strong>.
            </div>

            {{-- Hasil Evaluasi Akhir --}}
            <div>
                <div class="predicate-inline">
                    Predikat: {{ $grade->predicate_label }} &bull; <span>Nilai Akhir: {{ number_format((float) $grade->final_grade, 2) }}</span>
                </div>
            </div>
        </div>

        {{-- Tanda Tangan Resmi --}}
        <div class="cert-footer">
            <table class="sign-table">
                <tr>
                    <td>
                        <div class="sign-title">
                            Pimpinan / Pembimbing Lapangan<br>
                            <strong>{{ $application->industry->name }}</strong>
                        </div>
                        <div class="sign-name">
                            {{ $application->supervisor?->industrySupervisor?->user?->name ?? ($application->industry->contact_person ?? 'Pimpinan DUDI') }}
                        </div>
                        <div class="sign-nip">
                            {{ $application->supervisor?->industrySupervisor?->position ?? 'Pembimbing Lapangan DUDI' }}
                        </div>
                    </td>
                    <td>
                        <div class="sign-title">
                            {{ $certCity ?? 'Cariu' }}, {{ $grade->certificate_date ? $grade->certificate_date->translatedFormat('d F Y') : \Carbon\Carbon::today()->translatedFormat('d F Y') }}<br>
                            Kepala Sekolah {{ $schoolShort }}
                        </div>
                        <div class="sign-name">{{ $headmasterName }}</div>
                        <div class="sign-nip">NIP. {{ $headmasterNip }}</div>
                    </td>
                </tr>
            </table>
        </div>
    </div>

    {{-- ═════════════════════════════════════════════════════════════════ --}}
    {{-- HALAMAN 2: TRANSKRIP NILAI CAPAIAN KOMPETENSI (LAMPIRAN)         --}}
    {{-- ═════════════════════════════════════════════════════════════════ --}}
    <div class="page-2">
        <div class="transcript-header">
            <h3 class="transcript-title">Daftar Nilai Capaian Kompetensi Praktik Kerja Lapangan</h3>
            <div class="transcript-sub">Lampiran Sertifikat Nomor: {{ $grade->certificate_number ?? '-' }}</div>
        </div>

        {{-- Identitas Siswa & Mitra --}}
        <table class="info-table">
            <tr>
                <td class="info-label">Nama Siswa</td>
                <td class="info-sep">:</td>
                <td class="info-val">{{ $student->user->name }}</td>
                <td class="info-label">Mitra Industri (DUDI)</td>
                <td class="info-sep">:</td>
                <td class="info-val">{{ $application->industry->name }}</td>
            </tr>
            <tr>
                <td class="info-label">NIS / Rombel</td>
                <td class="info-sep">:</td>
                <td class="info-val">{{ $student->nis }} / {{ $student->classroom?->name ?? '-' }}</td>
                <td class="info-label">Pembimbing Industri</td>
                <td class="info-sep">:</td>
                <td class="info-val">{{ $application->supervisor?->industrySupervisor?->user?->name ?? '-' }}</td>
            </tr>
            <tr>
                <td class="info-label">Kompetensi Keahlian</td>
                <td class="info-sep">:</td>
                <td class="info-val">{{ $student->major?->name ?? '-' }} ({{ $student->major?->code ?? '-' }})</td>
                <td class="info-label">Guru Pembimbing</td>
                <td class="info-sep">:</td>
                <td class="info-val">{{ $application->supervisor?->teacher?->user?->name ?? '-' }}</td>
            </tr>
        </table>

        {{-- Tabel Nilai Capaian --}}
        <table class="grade-table">
            <thead>
                <tr>
                    <th style="width: 6%;">No</th>
                    <th style="width: 48%; text-align: left;">Komponen Penilaian Asesmen PKL</th>
                    <th style="width: 14%;">Bobot</th>
                    <th style="width: 16%;">Nilai Angka (0-100)</th>
                    <th style="width: 16%;">Kontribusi Skor</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td class="td-center">1</td>
                    <td>
                        <strong>Penilaian Aspek Lapangan Industri (DUDI)</strong>
                        <div style="font-size: 7.5pt; color: #475569; margin-top: 1px;">
                            Meliputi: Keterampilan Teknis, Disiplin Kerja, Tanggung Jawab, dan Etos Kerja Lapangan.
                            @if(!empty($grade->industry_notes))
                                <br><em>Catatan: "{{ $grade->industry_notes }}"</em>
                            @endif
                        </div>
                    </td>
                    <td class="td-center td-bold">60%</td>
                    <td class="td-center td-bold">{{ number_format((float) ($grade->industry_grade ?? 0), 2) }}</td>
                    <td class="td-center td-bold">{{ number_format(((float) ($grade->industry_grade ?? 0)) * 0.60, 2) }}</td>
                </tr>
                <tr>
                    <td class="td-center">2</td>
                    <td>
                        <strong>Penilaian Aspek Pembimbingan Sekolah</strong>
                        <div style="font-size: 7.5pt; color: #475569; margin-top: 1px;">
                            Meliputi: Sistematika Laporan PKL, Penguasaan Materi, Kedisiplinan Bimbingan, dan Sikap.
                            @if(!empty($grade->teacher_notes))
                                <br><em>Catatan: "{{ $grade->teacher_notes }}"</em>
                            @endif
                        </div>
                    </td>
                    <td class="td-center td-bold">40%</td>
                    <td class="td-center td-bold">{{ number_format((float) ($grade->teacher_grade ?? 0), 2) }}</td>
                    <td class="td-center td-bold">{{ number_format(((float) ($grade->teacher_grade ?? 0)) * 0.40, 2) }}</td>
                </tr>
                <tr class="bg-total">
                    <td colspan="2" style="text-align: right; padding-right: 5mm;">
                        NILAI AKHIR PRAKTIK KERJA LAPANGAN (100%)
                    </td>
                    <td class="td-center">100%</td>
                    <td class="td-center" style="font-size: 10pt;">{{ number_format((float) ($grade->final_grade ?? 0), 2) }}</td>
                    <td class="td-center" style="font-size: 10pt;">PREDIKAT: {{ $grade->predicate ?? '-' }}</td>
                </tr>
            </tbody>
        </table>

        {{-- Keterangan Predikat Mutu --}}
        <div class="predicate-legend">
            <strong>Keterangan Standar Predikat Kelulusan PKL:</strong><br>
            &bull; 85.00 – 100.00 : <strong>A (Sangat Baik / Amat Baik)</strong> | &bull; 75.00 – 84.99 : <strong>B (Baik)</strong> | &bull; 60.00 – 74.99 : <strong>C (Cukup)</strong> | &bull; &lt; 60.00 : <strong>D (Kurang)</strong>
        </div>

        {{-- Tanda Tangan Transkrip --}}
        <div style="margin-top: 5mm;">
            <table class="sign-table">
                <tr>
                    <td>
                        <div class="sign-title">
                            Mengetahui,<br>
                            Pembimbing Lapangan DUDI
                        </div>
                        <div class="sign-name">
                            {{ $application->supervisor?->industrySupervisor?->user?->name ?? ($application->industry->contact_person ?? 'Pembimbing DUDI') }}
                        </div>
                    </td>
                    <td>
                        <div class="sign-title">
                            {{ $certCity ?? 'Cariu' }}, {{ $grade->certificate_date ? $grade->certificate_date->translatedFormat('d F Y') : \Carbon\Carbon::today()->translatedFormat('d F Y') }}<br>
                            Guru Pembimbing Sekolah
                        </div>
                        <div class="sign-name">
                            {{ $application->supervisor?->teacher?->user?->name ?? 'Guru Pembimbing' }}
                        </div>
                        <div class="sign-nip">
                            NIP: {{ $application->supervisor?->teacher?->nip ?? '-' }}
                        </div>
                    </td>
                </tr>
            </table>
        </div>
    </div>

</body>
</html>
