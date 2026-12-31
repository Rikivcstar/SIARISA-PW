import { FilePond } from 'react-filepond';
import type { FilePondFile } from 'filepond';

import '@/lib/filepond-setup';

interface FilePondPickerProps {
    acceptedFileTypes: string[];
    expectedTypesLabel: string;
    maxFileSize: string;
    onFileChange: (file: File | null) => void;
    captureMethod?: 'camera' | 'camcorder' | 'microphone';
    labelIdle?: string;
}

export function FilePondPicker({
    acceptedFileTypes,
    expectedTypesLabel,
    maxFileSize,
    onFileChange,
    captureMethod,
    labelIdle = 'Seret berkas ke sini atau <span class="filepond--label-action">pilih berkas</span>',
}: FilePondPickerProps) {
    return (
        <FilePond
            className="siarisa-filepond"
            name="file"
            allowMultiple={false}
            allowProcess={false}
            instantUpload={false}
            maxFiles={1}
            captureMethod={captureMethod}
            acceptedFileTypes={acceptedFileTypes}
            maxFileSize={maxFileSize}
            credits={false}
            labelIdle={labelIdle}
            labelFileTypeNotAllowed="Format berkas ini belum didukung."
            fileValidateTypeLabelExpectedTypes={expectedTypesLabel}
            labelMaxFileSizeExceeded="Ukuran berkas terlalu besar."
            labelMaxFileSize={`Ukuran maksimal ${maxFileSize}.`}
            labelTapToCancel="Ketuk untuk membatalkan"
            labelTapToRetry="Ketuk untuk mencoba lagi"
            onupdatefiles={(items: FilePondFile[]) => {
                const selected = items[0]?.file;
                onFileChange(
                    selected
                        ? new File([selected], selected.name, {
                              type: selected.type,
                              lastModified: selected.lastModified,
                          })
                        : null,
                );
            }}
        />
    );
}
