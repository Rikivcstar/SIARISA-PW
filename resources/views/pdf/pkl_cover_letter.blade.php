<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Surat Pengantar Permohonan PKL - {{ $application->student?->user?->name ?? 'Siswa' }}</title>
    <style>
        @page {
            size: a4 portrait;
            margin: 18mm 20mm;
        }
        body {
            font-family: Helvetica, Arial, sans-serif;
            color: #1e293b;
            font-size: 10pt;
            line-height: 1.55;
            margin: 0;
        }
        table.meta {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 5mm;
        }
        table.meta td {
            padding: 0.6mm 0;
            vertical-align: top;
            font-size: 9.5pt;
        }
        table.info {
            width: 100%;
            border-collapse: collapse;
            margin: 3mm 0 4mm 0;
            border: 1px solid #cbd5e1;
        }
        table.info th, table.info td {
            border: 1px solid #cbd5e1;
            padding: 2mm 3mm;
            font-size: 9.5pt;
            text-align: left;
        }
        table.info th {
            background-color: #f1f5f9;
            color: #0A1F44;
            width: 34%;
            font-weight: bold;
        }
        .recipient {
            margin-bottom: 5mm;
            font-size: 9.5pt;
        }
        .paragraph {
            text-align: justify;
            margin-bottom: 3.5mm;
        }
        .signature-wrap {
            width: 100%;
            margin-top: 8mm;
        }
        .signature-box {
            width: 48%;
            margin-left: 52%;
            text-align: left;
            font-size: 9.5pt;
        }
        .signature-space {
            height: 18mm;
        }
    </style>
</head>
<body>
    @include('pdf.partials.school_letterhead')

    <table class="meta">
        <tr>
            <td style="width: 14%;">Nomor</td>
            <td style="width: 2%;">:</td>
            <td style="width: 50%; font-weight: bold;">{{ $letterNumber }}</td>
            <td style="width: 34%; text-align: right;">{{ $schoolCity }}, {{ $issuedDate }}</td>
        </tr>
        <tr>
            <td>Lampiran</td>
            <td>:</td>
            <td>1 (Satu) Berkas</td>
            <td></td>
        </tr>
        <tr>
            <td>Perihal</td>
            <td>:</td>
            <td style="font-weight: bold;">Permohonan Izin Praktik Kerja Lapangan (PKL)</td>
            <td></td>
        </tr>
    </table>

    <div class="recipient">
        <div>Kepada Yth.</div>
        <div style="font-weight: bold; color: #0A1F44;">Pimpinan / HRD {{ $application->industry?->name ?? '-' }}</div>
        <div>{{ $application->industry?->address ?? '-' }}</div>
        @if(!empty($application->industry?->city))
            <div>{{ $application->industry->city }}</div>
        @endif
        <div style="margin-top: 1mm;">di Tempat</div>
    </div>

    <div class="paragraph">
        <em>Assalamu'alaikum Warahmatullahi Wabarakatuh.</em>
    </div>

    <div class="paragraph">
        Dengan hormat, dalam rangka pelaksanaan program kurikulum Sekolah Menengah Kejuruan (SMK) untuk meningkatkan kompetensi keahlian serta kesiapan kerja peserta didik di dunia usaha dan dunia industri (DUDI), kami bermaksud mengajukan permohonan izin Praktik Kerja Lapangan (PKL) bagi siswa kami pada instansi/perusahaan yang Bapak/Ibu pimpin.
    </div>

    <div class="paragraph">
        Adapun data peserta didik yang kami ajukan adalah sebagai berikut:
    </div>

    @php
        $startDate = $application->start_date ?? $application->periodStage?->starts_on;
        $endDate = $application->end_date ?? $application->periodStage?->ends_on;
    @endphp

    <table class="info">
        <tr>
            <th>Nama Lengkap</th>
            <td style="font-weight: bold;">{{ $application->student?->user?->name ?? '-' }}</td>
        </tr>
        <tr>
            <th>NIS / NISN</th>
            <td>{{ $application->student?->nis ?? '-' }} / {{ $application->student?->nisn ?? '-' }}</td>
        </tr>
        <tr>
            <th>Kelas / Kompetensi Keahlian</th>
            <td>{{ $application->student?->classroom?->name ?? '-' }} &mdash; {{ $application->student?->major?->name ?? '-' }}</td>
        </tr>
        <tr>
            <th>Tahun Ajaran / Tahap</th>
            <td>{{ $application->academicYear?->name ?? '-' }} @if($application->periodStage) ({{ $application->periodStage->name }}) @endif</td>
        </tr>
        <tr>
            <th>Rencana Pelaksanaan PKL</th>
            <td>
                @if($startDate && $endDate)
                    {{ $startDate->locale('id')->translatedFormat('d F Y') }} s.d. {{ $endDate->locale('id')->translatedFormat('d F Y') }}
                @else
                    Menyesuaikan jadwal periode PKL sekolah
                @endif
            </td>
        </tr>
    </table>

    <div class="paragraph">
        Besar harapan kami agar Bapak/Ibu berkenan menerima serta memberikan bimbingan kepada peserta didik kami selama masa pelaksanaan PKL tersebut. Atas perhatian, kerja sama, dan dukungan Bapak/Ibu, kami ucapkan terima kasih.
    </div>

    <div class="paragraph">
        <em>Wassalamu'alaikum Warahmatullahi Wabarakatuh.</em>
    </div>

    <div class="signature-wrap">
        <div class="signature-box">
            <div>Mengetahui,</div>
            <div>Kepala {{ $schoolName }}</div>
            <div class="signature-space"></div>
            <div style="font-weight: bold; text-decoration: underline;">{{ $headmasterName }}</div>
            @if(!empty($headmasterNip))
                <div style="font-size: 8.5pt; color: #475569;">NIP. {{ $headmasterNip }}</div>
            @endif
        </div>
    </div>
</body>
</html>
