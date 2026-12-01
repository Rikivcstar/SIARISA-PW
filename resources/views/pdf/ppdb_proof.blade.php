<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Bukti Pendaftaran PPDB - {{ $applicant->full_name }}</title>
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
        .header {
            text-align: center;
            border-bottom: 2.5px solid #0A1F44;
            padding-bottom: 4mm;
            margin-bottom: 6mm;
        }
        .school-name {
            font-size: 14pt;
            font-weight: bold;
            color: #0A1F44;
            text-transform: uppercase;
            margin: 0;
        }
        .school-addr {
            font-size: 8.5pt;
            color: #64748b;
            margin-top: 1mm;
        }
        .doc-title {
            text-align: center;
            margin-bottom: 6mm;
        }
        .doc-title h2 {
            font-size: 13pt;
            font-weight: bold;
            color: #0A1F44;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin: 0;
        }
        .reg-box {
            margin-top: 2mm;
            display: inline-block;
            background-color: #0A1F44;
            color: #ffffff;
            padding: 1.5mm 6mm;
            border-radius: 4px;
            font-size: 9.5pt;
            font-weight: bold;
            letter-spacing: 0.8px;
        }
        .section-title {
            font-size: 10pt;
            font-weight: bold;
            color: #0A1F44;
            text-transform: uppercase;
            border-bottom: 1px solid #cbd5e1;
            padding-bottom: 1mm;
            margin: 5mm 0 2.5mm 0;
        }
        table.info {
            width: 100%;
            border-collapse: collapse;
        }
        table.info td {
            padding: 1.3mm 2mm;
            vertical-align: top;
            font-size: 9.5pt;
        }
        table.info td.lbl {
            width: 32%;
            color: #475569;
            font-weight: bold;
        }
        table.info td.sep {
            width: 3%;
        }
        table.docs {
            width: 100%;
            border-collapse: collapse;
            margin-top: 2mm;
            font-size: 9pt;
        }
        table.docs th, table.docs td {
            border: 1px solid #cbd5e1;
            padding: 2mm 3mm;
            text-align: left;
        }
        table.docs th {
            background-color: #0A1F44;
            color: #ffffff;
            font-size: 8.5pt;
            text-transform: uppercase;
        }
        .footer {
            margin-top: 12mm;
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
            font-size: 9pt;
        }
        .sign-space {
            height: 16mm;
        }
        .note-box {
            margin-top: 8mm;
            padding: 3mm 4mm;
            background-color: #f8fafc;
            border: 1px solid #cbd5e1;
            border-radius: 4px;
            font-size: 8.5pt;
            color: #475569;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="school-name">{{ $schoolName }}</div>
        <div class="school-addr">{{ $schoolAddress }} &bull; Panitia Penerimaan Peserta Didik Baru (PPDB)</div>
    </div>

    <div class="doc-title">
        <h2>Bukti Pendaftaran Calon Peserta Didik Baru</h2>
        <div class="reg-box">NO. PENDAFTARAN: {{ $regNumber }}</div>
    </div>

    <div class="section-title">A. Data Calon Siswa</div>
    <table class="info">
        <tr>
            <td class="lbl">Gelombang Pendaftaran</td>
            <td class="sep">:</td>
            <td><strong>{{ $applicant->wave?->name ?? '-' }}</strong></td>
        </tr>
        <tr>
            <td class="lbl">Nama Lengkap</td>
            <td class="sep">:</td>
            <td><strong>{{ $applicant->full_name }}</strong></td>
        </tr>
        <tr>
            <td class="lbl">NISN</td>
            <td class="sep">:</td>
            <td>{{ $applicant->nisn ?? '-' }}</td>
        </tr>
        <tr>
            <td class="lbl">Tempat, Tanggal Lahir</td>
            <td class="sep">:</td>
            <td>{{ $applicant->birth_place ?? '-' }}, {{ $applicant->birth_date ? $applicant->birth_date->translatedFormat('d F Y') : '-' }}</td>
        </tr>
        <tr>
            <td class="lbl">Jenis Kelamin</td>
            <td class="sep">:</td>
            <td>{{ $applicant->gender === 'male' ? 'Laki-laki' : ($applicant->gender === 'female' ? 'Perempuan' : '-') }}</td>
        </tr>
        <tr>
            <td class="lbl">Asal Sekolah</td>
            <td class="sep">:</td>
            <td>{{ $applicant->origin_school ?? '-' }} ({{ $applicant->graduation_year ?? '-' }})</td>
        </tr>
        <tr>
            <td class="lbl">No. HP / Orang Tua</td>
            <td class="sep">:</td>
            <td>{{ $applicant->phone ?? '-' }} / {{ $applicant->parent_name ?? '-' }} ({{ $applicant->parent_phone ?? '-' }})</td>
        </tr>
        <tr>
            <td class="lbl">Alamat</td>
            <td class="sep">:</td>
            <td>{{ $applicant->address ?? '-' }}</td>
        </tr>
    </table>

    <div class="section-title">B. Pilihan Kompetensi Keahlian</div>
    <table class="info">
        <tr>
            <td class="lbl">Pilihan Jurusan 1</td>
            <td class="sep">:</td>
            <td><strong>{{ $applicant->majorChoice1?->name ?? '-' }}</strong></td>
        </tr>
        <tr>
            <td class="lbl">Pilihan Jurusan 2</td>
            <td class="sep">:</td>
            <td>{{ $applicant->majorChoice2?->name ?? '-' }}</td>
        </tr>
        <tr>
            <td class="lbl">Status Pendaftaran</td>
            <td class="sep">:</td>
            <td><strong>{{ $applicant->status->label() }}</strong></td>
        </tr>
    </table>

    <div class="section-title">C. Kelengkapan Dokumen</div>
    <table class="docs">
        <thead>
            <tr>
                <th style="width: 8%;">No</th>
                <th style="width: 37%;">Jenis Dokumen</th>
                <th style="width: 35%;">Nama File</th>
                <th style="width: 20%;">Status</th>
            </tr>
        </thead>
        <tbody>
            @forelse($applicant->documents as $idx => $doc)
                <tr>
                    <td>{{ $idx + 1 }}</td>
                    <td>{{ $doc->typeLabel() }}</td>
                    <td>{{ $doc->original_name }}</td>
                    <td>{{ $doc->status->label() }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="4" style="text-align: center;">Belum ada dokumen yang diunggah.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="note-box">
        <strong>Catatan:</strong> Simpan bukti pendaftaran ini dengan baik. Pantau pengumuman hasil seleksi melalui portal SIARISA pada menu <em>Pengumuman Hasil PPDB</em>.
    </div>

    <div class="footer">
        <table class="sign-table">
            <tr>
                <td>
                    <div>Calon Peserta Didik,</div>
                    <div class="sign-space"></div>
                    <div><strong><u>{{ $applicant->full_name }}</u></strong></div>
                </td>
                <td>
                    <div>{{ $certCity }}, {{ ($applicant->submitted_at ?? now())->translatedFormat('d F Y') }}</div>
                    <div>Panitia PPDB {{ $schoolName }}</div>
                    <div class="sign-space"></div>
                    <div><strong><u>Panitia Verifikasi PPDB</u></strong></div>
                </td>
            </tr>
        </table>
    </div>
</body>
</html>
