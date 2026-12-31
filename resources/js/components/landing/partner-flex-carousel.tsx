import VektorLabGallery, { type ExperimentItem } from "@/components/ui/image-gallery";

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
    "https://images.unsplash.com/photo-1556761175-b413da4baf72",
    "https://images.unsplash.com/photo-1521737711867-e3b97375f902",
    "https://images.unsplash.com/photo-1497366754035-f200968a6e72",
    "https://images.unsplash.com/photo-1522071820081-009f0129c71c",
    "https://images.unsplash.com/photo-1497366811353-6870744d04b2",
    "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d",
];

export default function PartnerFlexCarousel({ partners }: PartnerFlexCarouselProps) {
    if (partners.length === 0) {
        return (
            <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8">
                <div className="flex min-h-[390px] items-center justify-center rounded-2xl border border-white/10 bg-[#0f0e14] px-6 text-center text-white sm:min-h-[460px] sm:rounded-[2rem]">
                    <div>
                        <p className="text-xs font-bold tracking-[0.14em] text-[#d1ff07] uppercase">Mitra PKL</p>
                        <h3 className="landing-display mt-3 text-xl font-bold sm:text-2xl">Data mitra sedang disiapkan</h3>
                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/60">
                            Galeri akan menampilkan foto dan informasi setelah mitra PKL diaktifkan oleh sekolah.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    const experiments: ExperimentItem[] = partners.map((partner, index) => ({
        id: String(partner.id),
        label: partner.name.toUpperCase(),
        description: [partner.address, partner.city].filter(Boolean).join(" · ") || "Mitra PKL SIARISA",
        imageUrl: partnerImages[index % partnerImages.length],
    }));

    return (
        <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5">
            <VektorLabGallery
                experiments={experiments}
                brandName="SIARISA"
                studioCode="PKL"
                copyrightText="© SIARISA"
                initialPalette="GREEN"
                className="partner-lab-gallery"
            />
        </div>
    );
}
