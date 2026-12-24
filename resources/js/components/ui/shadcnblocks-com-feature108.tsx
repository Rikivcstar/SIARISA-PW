import { Link } from '@inertiajs/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@radix-ui/react-tabs';
import { Layout, Pointer, Zap } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export interface Feature108TabContent {
    badge: string;
    title: string;
    description: string;
    buttonText: string;
    buttonHref?: string;
    imageSrc: string;
    imageAlt: string;
}

export interface Feature108Tab {
    value: string;
    icon: ReactNode;
    label: string;
    content: Feature108TabContent;
}

export interface Feature108Props {
    id?: string;
    badge?: string;
    heading?: string;
    description?: string;
    tabs?: Feature108Tab[];
}

const DEFAULT_TABS: Feature108Tab[] = [
    {
        value: 'tab-1',
        icon: <Zap className="h-auto w-4 shrink-0" />,
        label: 'Boost Revenue',
        content: {
            badge: 'Modern Tactics',
            title: 'Make your site a true standout.',
            description:
                'Discover new web trends that help you craft sleek, highly functional sites that drive traffic and convert leads into customers.',
            buttonText: 'See Plans',
            imageSrc:
                'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80',
            imageAlt: 'Kolaborasi tim siswa dan pembimbing',
        },
    },
    {
        value: 'tab-2',
        icon: <Pointer className="h-auto w-4 shrink-0" />,
        label: 'Higher Engagement',
        content: {
            badge: 'Expert Features',
            title: 'Boost your site with top-tier design.',
            description:
                'Use stellar design to easily engage users and strengthen their loyalty. Create a seamless experience that keeps them coming back for more.',
            buttonText: 'See Tools',
            imageSrc:
                'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=80',
            imageAlt: 'Aktivitas praktik kerja lapangan',
        },
    },
    {
        value: 'tab-3',
        icon: <Layout className="h-auto w-4 shrink-0" />,
        label: 'Stunning Layouts',
        content: {
            badge: 'Elite Solutions',
            title: 'Build an advanced web experience.',
            description:
                'Lift your brand with modern tech that grabs attention and drives action. Create a digital experience that stands out from the crowd.',
            buttonText: 'See Options',
            imageSrc:
                'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80',
            imageAlt: 'Evaluasi dan sertifikasi siswa',
        },
    },
];

const Feature108 = ({
    id,
    badge = 'shadcnblocks.com',
    heading = 'A Collection of Components Built With Shadcn & Tailwind',
    description = 'Join us to build flawless web solutions.',
    tabs = DEFAULT_TABS,
}: Feature108Props) => {
    return (
        <section id={id} className="mx-auto w-full max-w-7xl scroll-mt-24 px-5 py-16 sm:px-8 lg:py-20">
            <div className="mx-auto">
                <div className="flex flex-col items-center gap-4 text-center">
                    <Badge
                        variant="outline"
                        className="border-[#a9c82e]/50 bg-[#d2f442]/20 px-3.5 py-1 text-xs font-bold tracking-[0.12em] text-[#455717] uppercase"
                    >
                        {badge}
                    </Badge>
                    <h2 className="landing-display max-w-2xl text-4xl leading-[1.02] font-semibold tracking-[-0.03em] text-[#171a20] sm:text-5xl">
                        {heading}
                    </h2>
                    <p className="max-w-2xl text-sm leading-7 text-[#696d72] sm:text-base">
                        {description}
                    </p>
                </div>
                <Tabs defaultValue={tabs[0]?.value} className="mt-8">
                    <TabsList className="flex flex-col items-center justify-center gap-3 sm:flex-row md:gap-6">
                        {tabs.map((tab) => (
                            <TabsTrigger
                                key={tab.value}
                                value={tab.value}
                                className="flex cursor-pointer items-center gap-2 rounded-xl border border-transparent px-4 py-3 text-sm font-semibold text-[#696d72] transition-all hover:text-[#171a20] data-[state=active]:border-black/[0.08] data-[state=active]:bg-white data-[state=active]:text-[#171a20] data-[state=active]:shadow-sm"
                            >
                                {tab.icon} {tab.label}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                    <div className="mx-auto mt-8 max-w-screen-xl rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm lg:p-14">
                        {tabs.map((tab) => (
                            <TabsContent
                                key={tab.value}
                                value={tab.value}
                                className="grid place-items-center gap-10 lg:grid-cols-2 lg:gap-12"
                            >
                                <div className="flex flex-col gap-5">
                                    <Badge
                                        variant="outline"
                                        className="w-fit border-[#a9c82e]/50 bg-[#f6f5f0] text-[#455717]"
                                    >
                                        {tab.content.badge}
                                    </Badge>
                                    <h3 className="landing-display text-3xl leading-tight font-semibold tracking-[-0.025em] text-[#171a20] lg:text-5xl">
                                        {tab.content.title}
                                    </h3>
                                    <p className="text-sm leading-relaxed text-[#696d72] lg:text-base">
                                        {tab.content.description}
                                    </p>
                                    {tab.content.buttonHref ? (
                                        <Button
                                            asChild
                                            className="mt-2 w-fit gap-2 rounded-full bg-[#181A20] px-6 text-white hover:bg-[#2a2e38]"
                                            size="lg"
                                        >
                                            <Link href={tab.content.buttonHref}>
                                                {tab.content.buttonText}
                                            </Link>
                                        </Button>
                                    ) : (
                                        <Button
                                            className="mt-2 w-fit gap-2 rounded-full bg-[#181A20] px-6 text-white hover:bg-[#2a2e38]"
                                            size="lg"
                                        >
                                            {tab.content.buttonText}
                                        </Button>
                                    )}
                                </div>
                                <img
                                    src={tab.content.imageSrc}
                                    alt={tab.content.imageAlt}
                                    className="aspect-[16/10] w-full rounded-2xl object-cover shadow-md"
                                />
                            </TabsContent>
                        ))}
                    </div>
                </Tabs>
            </div>
        </section>
    );
};

export { Feature108 };
