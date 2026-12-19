<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Rekap Penempatan &amp; Pengajuan PKL</title>
    <style>
        @page {
            size: a4 landscape;
            margin: 14mm 15mm;
        }
        body {
            font-family: Helvetica, Arial, sans-serif;
            color: #1e293b;
            font-size: 9pt;
            margin: 0;
        }
        .header {
            text-align: center;
            border-bottom: 2px solid #0A1F44;
            padding-bottom: 3mm;
            margin-bottom: 4mm;
        }
        .header h1 {
            margin: 0;
            font-size: 13pt;
            color: #0A1F44;
            text-transform: uppercase;
        }
        .header p {
            margin: 1mm 0 0 0;
            font-size: 8.5pt;
            color: #64748b;
        }
        .meta {
            margin-bottom: 3mm;
            font-size: 8.5pt;
            color: #475569;
        }
        table {
            width: 100%;
            border-collapse: collapse;
        }
        th, td {
            border: 1px solid #cbd5e1;
            padding: 2mm 2.5mm;
            font-size: 8.3pt;
            vertical-align: middle;
        }
        th {
            background-color: #0A1F44;
            color: #ffffff;
            text-align: center;
            text-transform: uppercase;
            font-size: 7.5pt;
        }
        .center { text-align: center; }
        .bold { font-weight: bold; }
    </style>
</head>
<body>
    <div class="header">
        <h1>{{ $schoolName }}</h1>
        <p>{{ $schoolAddress }} &bull; Rekapitulasi Penempatan &amp; Pengajuan Praktik Kerja Lapangan (PKL)</p>
    </div>

    <div class="meta">
        Tahun Ajaran: <strong>{{ $activeYear?->name ?? 'Semua' }}</strong> &bull;
        Total Data: <strong>{{ $applications->count() }}</strong> &bull;
        Dicetak pada: {{ now()->locale('id')->translatedFormat('d F Y H:i') }}
    </div>

    <table>
        <thead>
            <tr>
                <th style="width: 4%;">No</th>
                <th style="width: 10%;">NIS</th>
                <th style="width: 19%;">Nama Siswa</th>
                <th style="width: 13%;">Kelas / Jurusan</th>
                <th style="width: 21%;">DUDI / Industri</th>
                <th style="width: 14%;">Periode PKL</th>
                <th style="width: 11%;">Guru Pembimbing</th>
                <th style="width: 8%;">Status</th>
            </tr>
        </thead>
        <tbody>
            @forelse($applications as $idx => $app)
                @php
                    $start = $app->start_date ?? $app->periodStage?->starts_on;
                    $end = $app->end_date ?? $app->periodStage?->ends_on;
                    $statusLabel = match ($app->status->value) {
                        'approved' => 'Disetujui',
                        'submitted' => 'Diproses',
                        'rejected' => 'Ditolak',
                        default => $app->status->value,
                    };
                @endphp
                <tr>
                    <td class="center">{{ $idx + 1 }}</td>
                    <td class="center">{{ $app->student?->nis ?? '-' }}</td>
                    <td class="bold">{{ $app->student?->user?->name ?? '-' }}</td>
                    <td class="center">{{ $app->student?->classroom?->name ?? '-' }} ({{ $app->student?->major?->code ?? '-' }})</td>
                    <td>{{ $app->industry?->name ?? '-' }}</td>
                    <td class="center">
                        @if($start && $end)
                            {{ $start->format('d/m/Y') }} - {{ $end->format('d/m/Y') }}
                        @else
                            -
                        @endif
                    </td>
                    <td>{{ $app->supervisor?->teacher?->user?->name ?? '-' }}</td>
                    <td class="center bold">{{ $statusLabel }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="8" class="center">Tidak ada data pengajuan/penempatan PKL.</td>
                </tr>
            @endforelse
        </tbody>
    </table>
</body>
</html>
