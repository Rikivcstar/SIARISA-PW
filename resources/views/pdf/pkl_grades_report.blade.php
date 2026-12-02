<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Rekap Nilai PKL</title>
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
            margin-bottom: 5mm;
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
        table {
            width: 100%;
            border-collapse: collapse;
        }
        th, td {
            border: 1px solid #cbd5e1;
            padding: 2mm 2.5mm;
            font-size: 8.5pt;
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
        .meta {
            margin-bottom: 3mm;
            font-size: 8.5pt;
            color: #475569;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>{{ $schoolName }}</h1>
        <p>{{ $schoolAddress }} &bull; Laporan Rekapitulasi Nilai Praktik Kerja Lapangan (PKL)</p>
    </div>

    <div class="meta">
        Tahun Ajaran: <strong>{{ $activeYear?->name ?? 'Semua' }}</strong> &bull;
        Dicetak pada: {{ now()->translatedFormat('d F Y H:i') }}
    </div>

    <table>
        <thead>
            <tr>
                <th style="width: 4%;">No</th>
                <th style="width: 10%;">NIS</th>
                <th style="width: 20%;">Nama Siswa</th>
                <th style="width: 12%;">Kelas / Jurusan</th>
                <th style="width: 22%;">DUDI / Industri</th>
                <th style="width: 8%;">Industri (60%)</th>
                <th style="width: 8%;">Guru (40%)</th>
                <th style="width: 8%;">Nilai Akhir</th>
                <th style="width: 8%;">Predikat</th>
            </tr>
        </thead>
        <tbody>
            @forelse($applications as $idx => $app)
                <tr>
                    <td class="center">{{ $idx + 1 }}</td>
                    <td class="center">{{ $app->student?->nis ?? '-' }}</td>
                    <td class="bold">{{ $app->student?->user?->name ?? '-' }}</td>
                    <td class="center">{{ $app->student?->classroom?->name ?? '-' }} ({{ $app->student?->major?->code ?? '-' }})</td>
                    <td>{{ $app->industry?->name ?? '-' }}</td>
                    <td class="center">{{ $app->grade?->industry_grade ?? '-' }}</td>
                    <td class="center">{{ $app->grade?->teacher_grade ?? '-' }}</td>
                    <td class="center bold">{{ $app->grade?->final_grade ?? '-' }}</td>
                    <td class="center bold">{{ $app->grade?->predicate ?? '-' }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="9" class="center">Tidak ada data nilai PKL.</td>
                </tr>
            @endforelse
        </tbody>
    </table>
</body>
</html>
