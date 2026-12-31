import { FilePond } from 'react-filepond';
import { router } from '@inertiajs/react';

import '@/lib/filepond-setup';

interface PpdbDocumentPondProps {
    documentType: string;
    documentLabel: string;
}

export function PpdbDocumentPond({
    documentType,
    documentLabel,
}: PpdbDocumentPondProps) {
    return (
        <FilePond
            className="siarisa-filepond"
            name="file"
            allowMultiple={false}
            maxFiles={1}
            instantUpload
            acceptedFileTypes={['application/pdf', 'image/jpeg', 'image/png']}
            maxFileSize="2MB"
            credits={false}
            labelIdle='Seret berkas ke sini atau <span class="filepond--label-action">pilih berkas</span>'
            labelFileTypeNotAllowed="Format berkas ini belum didukung."
            fileValidateTypeLabelExpectedTypes="Gunakan PDF, JPG, atau PNG."
            labelMaxFileSizeExceeded="Ukuran berkas terlalu besar."
            labelMaxFileSize="Ukuran maksimal 2 MB."
            labelTapToCancel="Ketuk untuk membatalkan"
            labelTapToRetry="Ketuk untuk mencoba lagi"
            labelFileProcessing="Mengunggah"
            labelFileProcessingComplete="Unggahan selesai"
            labelFileProcessingError="Unggahan gagal"
            server={{
                process: (
                    _fieldName,
                    file,
                    _metadata,
                    load,
                    error,
                    progress,
                    abort,
                ) => {
                    let cancelRequest: { cancel: () => void } | undefined;

                    router.post(
                        '/ppdb/apply/documents',
                        { type: documentType, file },
                        {
                            forceFormData: true,
                            preserveScroll: true,
                            onCancelToken: (token) => {
                                cancelRequest = token;
                            },
                            onProgress: (event) => {
                                if (event) {
                                    progress(
                                        true,
                                        event.loaded,
                                        event.total ?? event.loaded,
                                    );
                                }
                            },
                            onSuccess: () => load('uploaded'),
                            onError: (errors) =>
                                error(
                                    errors.file ??
                                        `Gagal mengunggah ${documentLabel.toLowerCase()}. Silakan coba lagi.`,
                                ),
                        },
                    );

                    return {
                        abort: () => {
                            cancelRequest?.cancel();
                            abort();
                        },
                    };
                },
            }}
        />
    );
}
