<table style="width: 100%; border-collapse: collapse; border-bottom: 3px solid #0A1F44; margin-bottom: 2px;">
    <tr>
        <td style="width: 16%; text-align: left; vertical-align: middle; padding-bottom: 3mm; border: none;">
            @if(!empty($logoDataUri))
                <img src="{{ $logoDataUri }}" alt="Logo Sekolah" style="width: 18mm; height: 18mm; object-fit: contain;">
            @endif
        </td>
        <td style="width: 84%; text-align: center; vertical-align: middle; padding-bottom: 3mm; border: none; padding-right: 12mm;">
            <div style="font-size: 9.5pt; font-weight: bold; text-transform: uppercase; color: #334155; letter-spacing: 0.5px;">
                {{ $foundationName }}
            </div>
            <div style="font-size: 14pt; font-weight: bold; text-transform: uppercase; color: #0A1F44; margin-top: 0.5mm;">
                {{ $schoolName }}
            </div>
            <div style="font-size: 8.5pt; color: #475569; margin-top: 1mm;">
                {{ $schoolAddress }}
            </div>
            @if(!empty($schoolPhone) || !empty($schoolEmail) || !empty($schoolNpsn))
                <div style="font-size: 8pt; color: #64748b; margin-top: 0.5mm;">
                    @if(!empty($schoolNpsn)) NPSN: {{ $schoolNpsn }} @endif
                    @if(!empty($schoolPhone)) &bull; Telp: {{ $schoolPhone }} @endif
                    @if(!empty($schoolEmail)) &bull; Email: {{ $schoolEmail }} @endif
                </div>
            @endif
        </td>
    </tr>
</table>
<div style="border-top: 1px solid #0A1F44; margin-bottom: 6mm;"></div>
