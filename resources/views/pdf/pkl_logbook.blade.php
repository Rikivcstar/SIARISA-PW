<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Logbook PKL - {{ $application->student?->user?->name ?? 'Siswa' }}</title>
    <style>
        @page {
            size: a4 portrait;
            margin: 15mm 16mm;
        }
        body {
            font-family: Helvetica, Arial, sans-serif;
            color: #1e293b;
            font-size: 9pt;
            line-height: 1.45;
            margin: 0;
        }
        .doc-title {
            text-align: center;
            margin-bottom: 4mm;
        }
        .doc-title h2 {
            margin: 0;
            font-size: 12pt;
            font-weight: bold;
            color: #0A1F44;
            text-transform: uppercase;
            letter-spacing: 0.4px;
        }
        .doc-title p {
            margin: 1mm 0 0 0;
            font-size: 8.5pt;
            color: #475569;
        }
        table.meta {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 4mm;
            border: 1px solid #cbd5e1;
        }
        table.meta th, table.meta td {
            border: 1px solid #cbd5e1;
            padding: 1.4mm 2.5mm;
            font-size: 8.5pt;
            vertical-align: top;
            text-align: left;
        }
        table.meta th {
            width: 22%;
            background-color: #f8fafc;
            color: #0A1F44;
            font-weight: bold;
        }
        table.meta td {
            width: 28%;
        }
        table.summary {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 4.5mm;
        }
        table.summary th, table.summary td {
            border: 1px solid #cbd5e1;
            padding: 1.5mm 2mm;
            text-align: center;
            font-size: 8.2pt;
        }
        table.summary th {
            background-color: #0A1F44;
            color: #ffffff;
            text-transform: uppercase;
            font-size: 7.4pt;
        }
        table.summary td {
            font-weight: bold;
            font-size: 9pt;
        }
        .section-heading {
            font-size: 9pt;
            font-weight: bold;
            color: #0A1F44;
            text-transform: uppercase;
            margin: 3.5mm 0 2mm 0;
        }
        table.logbook {
            width: 100%;
            border-collapse: collapse;
        }
        table.logbook th, table.logbook td {
            border: 1px solid #cbd5e1;
            padding: 1.8mm 2.2mm;
            font-size: 8.2pt;
            vertical-align: top;
        }
        table.logbook th {
            background-color: #0A1F44;
            color: #ffffff;
            text-align: center;
            text-transform: uppercase;
            font-size: 7.4pt;
        }
        .center { text-align: center; }
        .richtext p { margin: 0 0 1.2mm 0; }
        .richtext p:last-child { margin-bottom: 0; }
        .richtext ul, .richtext ol { margin: 0.8mm 0; padding-left: 4.5mm; }
        .richtext li { margin-bottom: 0.6mm; }
        .richtext blockquote {
            margin: 1mm 0;
            padding-left: 2.5mm;
            border-left: 2px solid #94a3b8;
            color: #475569;
            font-style: italic;
        }
        table.signatures {
            width: 100%;
            border-collapse: collapse;
            margin-top: 7mm;
            page-break-inside: avoid;
        }
        table.signatures td {
            width: 50%;
            vertical-align: top;
            text-align: center;
            font-size: 8.5pt;
            border: none;
            padding: 0 4mm;
        }
        .sig-space {
            height: 16mm;
        }
    </style>
</head>
<body>
    @include('pdf.partials.school_letterhead')

    <div class="doc-title">
        <h2>Buku Jurnal Kegiatan &amp; Rekap Presensi PKL</h2>
        <p>Tahun Ajaran {{ $application->academicYear?->name ?? '-' }} @if($application->periodStage) &bull; {{ $application->periodStage->name }} @endif</p>
    </div>

    @php
        $startDate = $application->start_date ?? $application->periodStage?->starts_on;
        $endDate = $application->end_date ?? $application->periodStage?->ends_on;
    @endphp

    <table class="meta">
        <tr>
            <th>Nama Siswa</th>
            <td style="font-weight: bold;">{{ $application->student?->user?->name ?? '-' }}</td>
            <th>DUDI / Industri</th>
            <td style="font-weight: bold;">{{ $application->industry?->name ?? '-' }}</td>
        </tr>
        <tr>
            <th>NIS / NISN</th>
            <td>{{ $application->student?->nis ?? '-' }} / {{ $application->student?->nisn ?? '-' }}</td>
            <th>Periode PKL</th>
            <td>
                @if($startDate && $endDate)
                    {{ $startDate->locale('id')->translatedFormat('d M Y') }} - {{ $endDate->locale('id')->translatedFormat('d M Y') }}
                @else
                    -
                @endif
            </td>
        </tr>
        <tr>
            <th>Kelas / Jurusan</th>
            <td>{{ $application->student?->classroom?->name ?? '-' }} ({{ $application->student?->major?->code ?? '-' }})</td>
            <th>Guru Pembimbing</th>
            <td>{{ $application->supervisor?->teacher?->user?->name ?? '-' }}</td>
        </tr>
        <tr>
            <th>Alamat DUDI</th>
            <td>{{ $application->industry?->address ?? '-' }}</td>
            <th>Pembimbing DUDI</th>
            <td>{{ $application->supervisor?->industrySupervisor?->user?->name ?? ($application->industry?->contact_person ?? '-') }}</td>
        </tr>
    </table>

    <div class="section-heading">Ringkasan Presensi &amp; Jurnal</div>
    <table class="summary">
        <thead>
            <tr>
                <th>Hadir</th>
                <th>Izin</th>
                <th>Sakit</th>
                <th>Alpa</th>
                <th>% Kehadiran</th>
                <th>Total Jurnal</th>
                <th>Tervalidasi</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>{{ $attendanceSummary['present'] }}</td>
                <td>{{ $attendanceSummary['permission'] }}</td>
                <td>{{ $attendanceSummary['sick'] }}</td>
                <td>{{ $attendanceSummary['absent'] }}</td>
                <td>{{ $attendanceSummary['rate'] }}%</td>
                <td>{{ $journalSummary['total'] }}</td>
                <td>{{ $journalSummary['validated'] }}</td>
            </tr>
        </tbody>
    </table>

    <div class="section-heading">Catatan Jurnal Aktivitas Harian</div>
    <table class="logbook">
        <thead>
            <tr>
                <th style="width: 5%;">No</th>
                <th style="width: 15%;">Tanggal</th>
                <th style="width: 16%;">Lokasi / Divisi</th>
                <th style="width: 44%;">Rincian Aktivitas &amp; Kegiatan</th>
                <th style="width: 11%;">Status</th>
                <th style="width: 9%;">Paraf</th>
            </tr>
        </thead>
        <tbody>
            @forelse($journals as $idx => $journal)
                @php
                    $statusLabel = match ($journal->status->value) {
                        'validated' => 'Tervalidasi',
                        'pending' => 'Menunggu',
                        'rejected' => 'Revisi',
                        default => $journal->status->value,
                    };
                    $safeHtml = trim(strip_tags($journal->activity, '<p><br><strong><b><em><i><u><ul><ol><li><blockquote>'));
                    $hasHtmlTags = preg_match('/<\/?[a-z][\s\S]*>/i', $safeHtml) === 1;
                @endphp
                <tr>
                    <td class="center">{{ $idx + 1 }}</td>
                    <td class="center">{{ $journal->date?->locale('id')->translatedFormat('d M Y') ?? '-' }}</td>
                    <td>{{ $journal->location ?: '-' }}</td>
                    <td class="richtext">
                        @if($hasHtmlTags)
                            {!! $safeHtml !!}
                        @else
                            {!! nl2br(e($safeHtml)) !!}
                        @endif
                    </td>
                    <td class="center">{{ $statusLabel }}</td>
                    <td class="center">&nbsp;</td>
                </tr>
            @empty
                <tr>
                    <td colspan="6" class="center">Belum ada catatan jurnal kegiatan PKL.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <table class="signatures">
        <tr>
            <td>
                <div>Mengetahui,</div>
                <div>Pembimbing Lapangan (DUDI)</div>
                <div class="sig-space"></div>
                <div style="font-weight: bold; text-decoration: underline;">
                    {{ $application->supervisor?->industrySupervisor?->user?->name ?? ($application->industry?->contact_person ?? '........................................') }}
                </div>
            </td>
            <td>
                <div>{{ $schoolCity }}, {{ $issuedDate }}</div>
                <div>Guru Pembimbing Sekolah</div>
                <div class="sig-space"></div>
                <div style="font-weight: bold; text-decoration: underline;">
                    {{ $application->supervisor?->teacher?->user?->name ?? '........................................' }}
                </div>
                @if(!empty($application->supervisor?->teacher?->nip))
                    <div style="font-size: 8pt; color: #475569;">NIP. {{ $application->supervisor->teacher->nip }}</div>
                @endif
            </td>
        </tr>
    </table>
</body>
</html>
