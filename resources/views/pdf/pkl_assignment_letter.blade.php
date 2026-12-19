<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Surat Tugas PKL - {{ $application->student?->user?->name ?? 'Siswa' }}</title>
    <style>
        @page {
            size: a4 portrait;
            margin: 18mm 20mm;
        }
        body {
            font-family: Helvetica, Arial, sans-serif;
            color: #1e293b;
            font-size: 10pt;
            line-height: 1.5;
            margin: 0;
        }
        .doc-title {
            text-align: center;
            margin-bottom: 5mm;
        }
        .doc-title h2 {
            margin: 0;
            font-size: 12.5pt;
            font-weight: bold;
            color: #0A1F44;
            text-transform: uppercase;
            text-decoration: underline;
            letter-spacing: 0.5px;
        }
        .doc-title .nomor {
            margin-top: 1mm;
            font-size: 9.5pt;
            font-weight: bold;
            color: #334155;
        }
        .section-heading {
            font-size: 9.5pt;
            font-weight: bold;
            color: #0A1F44;
            text-transform: uppercase;
            margin: 4mm 0 2mm 0;
        }
        table.info {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 3.5mm;
            border: 1px solid #cbd5e1;
        }
        table.info th, table.info td {
            border: 1px solid #cbd5e1;
            padding: 1.8mm 3mm;
            font-size: 9.2pt;
            text-align: left;
            vertical-align: top;
        }
        table.info th {
            background-color: #f1f5f9;
            color: #0A1F44;
            width: 34%;
            font-weight: bold;
        }
        .paragraph {
            text-align: justify;
            margin-bottom: 3mm;
            font-size: 9.5pt;
        }
        ul.duties {
            margin: 1mm 0 4mm 0;
            padding-left: 5mm;
            font-size: 9.3pt;
        }
        ul.duties li {
            margin-bottom: 1mm;
        }
        .signature-wrap {
            width: 100%;
            margin-top: 6mm;
        }
        .signature-box {
            width: 48%;
            margin-left: 52%;
            text-align: left;
            font-size: 9.5pt;
        }
        .signature-space {
            height: 17mm;
        }
    </style>
</head>
<body>
    @include('pdf.partials.school_letterhead')

    <div class="doc-title">
        <h2>Surat Tugas Pembimbing &amp; Penempatan PKL</h2>
        <div class="nomor">Nomor: {{ $letterNumber }}</div>
    </div>

    <div class="paragraph">
        Kepala {{ $schoolName }} dengan ini menugaskan kepada Guru Pembimbing dan Siswa Peserta Praktik Kerja Lapangan (PKL) Tahun Ajaran <strong>{{ $application->academicYear?->name ?? '-' }}</strong> untuk melaksanakan tugas pembimbingan, pemantauan, dan kegiatan PKL sesuai penempatan yang telah disetujui.
    </div>

    <div class="section-heading">1. Data Guru Pembimbing Sekolah</div>
    <table class="info">
        <tr>
            <th>Nama Guru Pembimbing</th>
            <td style="font-weight: bold;">{{ $application->supervisor?->teacher?->user?->name ?? 'Belum ditetapkan' }}</td>
        </tr>
        <tr>
            <th>NIP</th>
            <td>{{ $application->supervisor?->teacher?->nip ?? '-' }}</td>
        </tr>
        <tr>
            <th>Nomor Telepon / WA</th>
            <td>{{ $application->supervisor?->teacher?->phone ?? '-' }}</td>
        </tr>
    </table>

    <div class="section-heading">2. Data Siswa Peserta PKL</div>
    <table class="info">
        <tr>
            <th>Nama Siswa</th>
            <td style="font-weight: bold;">{{ $application->student?->user?->name ?? '-' }}</td>
        </tr>
        <tr>
            <th>NIS / NISN</th>
            <td>{{ $application->student?->nis ?? '-' }} / {{ $application->student?->nisn ?? '-' }}</td>
        </tr>
        <tr>
            <th>Kelas / Jurusan</th>
            <td>{{ $application->student?->classroom?->name ?? '-' }} ({{ $application->student?->major?->name ?? '-' }})</td>
        </tr>
    </table>

    @php
        $startDate = $application->start_date ?? $application->periodStage?->starts_on;
        $endDate = $application->end_date ?? $application->periodStage?->ends_on;
    @endphp

    <div class="section-heading">3. Lokasi Penempatan (DUDI) &amp; Jadwal</div>
    <table class="info">
        <tr>
            <th>Nama DUDI / Industri</th>
            <td style="font-weight: bold;">{{ $application->industry?->name ?? '-' }}</td>
        </tr>
        <tr>
            <th>Alamat Lokasi</th>
            <td>{{ $application->industry?->address ?? '-' }} @if(!empty($application->industry?->city)), {{ $application->industry->city }} @endif</td>
        </tr>
        <tr>
            <th>Pembimbing Lapangan (DUDI)</th>
            <td>
                {{ $application->supervisor?->industrySupervisor?->user?->name ?? ($application->industry?->contact_person ?? '-') }}
                @if(!empty($application->supervisor?->industrySupervisor?->position))
                    ({{ $application->supervisor->industrySupervisor->position }})
                @endif
            </td>
        </tr>
        <tr>
            <th>Periode Pelaksanaan</th>
            <td style="font-weight: bold;">
                @if($startDate && $endDate)
                    {{ $startDate->locale('id')->translatedFormat('d F Y') }} s.d. {{ $endDate->locale('id')->translatedFormat('d F Y') }}
                @else
                    Sesuai kalender PKL sekolah
                @endif
                @if($application->periodStage)
                    &mdash; {{ $application->periodStage->name }}
                @endif
            </td>
        </tr>
    </table>

    <div class="paragraph" style="margin-bottom: 1mm;">
        <strong>Uraian Tugas:</strong>
    </div>
    <ul class="duties">
        <li>Guru Pembimbing melaksanakan pengantaran, monitoring berkala, validasi jurnal kegiatan, serta penilaian akhir PKL siswa.</li>
        <li>Siswa melaksanakan kegiatan PKL sesuai tata tertib DUDI, mengisi presensi dan jurnal harian melalui sistem SIARISA, serta menjaga nama baik almamater.</li>
    </ul>

    <div class="signature-wrap">
        <div class="signature-box">
            <div>Ditetapkan di {{ $schoolCity }}</div>
            <div>Pada tanggal {{ $issuedDate }}</div>
            <div style="margin-top: 1mm;">Kepala {{ $schoolName }}</div>
            <div class="signature-space"></div>
            <div style="font-weight: bold; text-decoration: underline;">{{ $headmasterName }}</div>
            @if(!empty($headmasterNip))
                <div style="font-size: 8.5pt; color: #475569;">NIP. {{ $headmasterNip }}</div>
            @endif
        </div>
    </div>
</body>
</html>
