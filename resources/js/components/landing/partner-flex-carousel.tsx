import { useState } from "react";
import { MapPin } from "lucide-react";
import ImageGallery from "@/components/ui/image-gallery";
import type { ImageGalleryItem } from "@/components/ui/image-gallery";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

export interface PklPartnerCard {
    id: number;
    name: string;
    city: string | null;
    address?: string | null;
}

interface PartnerFlexCarouselProps {
    partners: PklPartnerCard[];
}

const partnerImages = [
    "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1600&q=85",
    "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=85",
    "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=85",
    "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1600&q=85",
    "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1600&q=85",
    "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=1600&q=85",
];

export default function PartnerFlexCarousel({ partners }: PartnerFlexCarouselProps) {
    const [selectedPartner, setSelectedPartner] = useState<PklPartnerCard | null>(null);

    if (partners.length === 0) {
        return (
            <p className="mx-auto max-w-7xl rounded-2xl border border-white/15 bg-white/[0.04] p-5 text-sm text-white/65">
                Informasi mitra PKL akan ditampilkan setelah sekolah mengaktifkan data mitra.
            </p>
        );
    }

    const items: ImageGalleryItem[] = partners.map((partner, index) => ({
        id: partner.id,
        src: partnerImages[index % partnerImages.length],
        alt: `Foto lingkungan kerja untuk mitra ${partner.name}`,
        title: partner.name,
        subtitle: partner.city || "Mitra PKL SIARISA",
    }));

    return (
        <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8">
            <ImageGallery
                items={items}
                onSelect={(item) => {
                    const partner = partners.find((entry) => entry.id === item.id);
                    if (partner) setSelectedPartner(partner);
                }}
            />

            <Dialog open={selectedPartner !== null} onOpenChange={(open) => !open && setSelectedPartner(null)}>
                <DialogContent className="max-h-[85vh] overflow-y-auto rounded-3xl border border-white/10 bg-[#171a20] p-6 text-white shadow-2xl sm:max-w-xl sm:p-8">
                    {selectedPartner && (
                        <>
                            <DialogHeader className="pr-8 text-left">
                                <p className="text-[10px] font-bold tracking-[0.16em] text-[#d1ff07] uppercase">
                                    Mitra PKL SIARISA
                                </p>
                                <DialogTitle className="landing-display text-2xl font-bold leading-tight text-white sm:text-3xl">
                                    {selectedPartner.name}
                                </DialogTitle>
                                <DialogDescription className="text-sm leading-6 text-white/65">
                                    Informasi tempat praktik yang tercatat aktif di sistem sekolah.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="mt-2 rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:p-5">
                                <div className="flex items-start gap-3">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#d1ff07] text-[#101318]">
                                        <MapPin className="size-5" />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-white/45">Lokasi mitra</p>
                                        {selectedPartner.address && (
                                            <p className="mt-1 text-sm leading-6 text-white">{selectedPartner.address}</p>
                                        )}
                                        {selectedPartner.city && (
                                            <p className="mt-1 text-sm text-white/65">{selectedPartner.city}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <p className="text-xs leading-5 text-white/45">
                                Ketersediaan tempat dan kuota mengikuti gelombang PKL yang ditetapkan sekolah bersama mitra.
                            </p>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
