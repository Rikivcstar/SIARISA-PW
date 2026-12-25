import { Link, usePage } from '@inertiajs/react';
import {
    faAward,
    faBookOpenReader,
    faBriefcase,
    faBuilding,
    faBullhorn,
    faCalendarCheck,
    faCalendarDays,
    faChalkboardUser,
    faChevronDown,
    faChevronUp,
    faClipboardList,
    faClockRotateLeft,
    faGaugeHigh,
    faGear,
    faGraduationCap,
    faLayerGroup,
    faSchool,
    faUserCheck,
    faUserGraduate,
    faUsers,
    type IconDefinition,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useState } from 'react';
import AppLogo from '@/components/app-logo';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { dashboard } from '@/routes';

interface NavItemWithBadge {
    title: string;
    href: string;
    icon: IconDefinition;
    badge?: number | string | null;
}

export function AppSidebar() {
    const { auth, counts } = usePage().props as {
        auth?: { user?: { roles?: string[] } };
        counts?: {
            industries?: number;
            students?: number;
            teachers?: number;
            pending_pkl?: number;
            pending_journals?: number;
            pending_ppdb?: number | null;
            unassigned_accounts?: number | null;
        };
    };
    const { isCurrentUrl } = useCurrentUrl();
    const roles = auth?.user?.roles ?? [];

    const isAdmin = roles.includes('admin');
    const isHeadmaster = roles.includes('headmaster');
    const isTeacher = roles.includes('teacher');
    const isStudent = roles.includes('student');
    const isIndustry = roles.includes('industry_supervisor');
    const isApplicant = roles.includes('applicant');

    // State untuk hide/show section dengan panah bawah & atas
    const [openSections, setOpenSections] = useState<Record<string, boolean>>({
        master: true,
        'pkl-admin': true,
        'pkl-student': true,
        'pkl-teacher': true,
        'pkl-industry': true,
        ppdb: true,
        system: true,
    });

    const toggleSection = (key: string) => {
        setOpenSections((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    // Menu Utama
    const mainItems: NavItemWithBadge[] = [
        {
            title: 'Dashboard',
            href: dashboard(),
            icon: faGaugeHigh,
        },
    ];

    // Master Data (Admin)
    const masterItems: NavItemWithBadge[] = [
        {
            title: 'DUDI / Industri Mitra',
            href: '/master/industries',
            icon: faBuilding,
            badge: counts?.industries ?? 0,
        },
        {
            title: 'Data Jurusan',
            href: '/master/majors',
            icon: faGraduationCap,
        },
        {
            title: 'Tahun Ajaran & Kelas',
            href: '/master/academic-years',
            icon: faSchool,
        },
        {
            title: 'Data Guru Pembimbing',
            href: '/master/teachers',
            icon: faChalkboardUser,
            badge: counts?.teachers ?? 0,
        },
        {
            title: 'Data Siswa',
            href: '/master/students',
            icon: faUserGraduate,
            badge: counts?.students ?? 0,
        },
    ];

    // Modul PKL - Admin
    const pklAdminItems: NavItemWithBadge[] = [
        {
            title: 'Periode & Gelombang PKL',
            href: '/pkl/periods',
            icon: faCalendarDays,
        },
        {
            title: 'Pengajuan & Penempatan',
            href: '/pkl/applications',
            icon: faBriefcase,
            badge:
                counts?.pending_pkl && counts.pending_pkl > 0
                    ? counts.pending_pkl
                    : null,
        },
        {
            title: 'Rekap Presensi & Jurnal',
            href: '/pkl/monitoring',
            icon: faBookOpenReader,
            badge:
                counts?.pending_journals && counts.pending_journals > 0
                    ? counts.pending_journals
                    : null,
        },
        {
            title: 'Rekap Nilai PKL',
            href: '/pkl/grades',
            icon: faAward,
        },
        {
            title: 'Laporan Akhir PKL',
            href: '/pkl/reports',
            icon: faClipboardList,
        },
        {
            title: 'Kunjungan Monitoring',
            href: '/pkl/supervisor/visits',
            icon: faUserCheck,
        },
    ];

    // Modul PKL - Siswa
    const pklStudentItems: NavItemWithBadge[] = [
        {
            title: 'Pengajuan Tempat PKL',
            href: '/pkl/applications',
            icon: faBriefcase,
        },
        {
            title: 'Absensi Harian',
            href: '/pkl/attendance',
            icon: faCalendarCheck,
        },
        {
            title: 'Jurnal Kegiatan',
            href: '/pkl/journal',
            icon: faBookOpenReader,
        },
        {
            title: 'Laporan Akhir PKL',
            href: '/pkl/reports',
            icon: faClipboardList,
        },
        {
            title: 'Nilai & Sertifikat',
            href: '/pkl/my-grade',
            icon: faAward,
        },
    ];

    // Modul PKL - Guru Pembimbing
    const pklTeacherItems: NavItemWithBadge[] = [
        {
            title: 'Siswa Bimbingan',
            href: '/pkl/supervisor/students',
            icon: faUsers,
        },
        {
            title: 'Validasi Presensi',
            href: '/pkl/supervisor/attendances',
            icon: faCalendarCheck,
        },
        {
            title: 'Validasi Jurnal',
            href: '/pkl/supervisor/journals',
            icon: faUserCheck,
        },
        {
            title: 'Penilaian Pembimbing',
            href: '/pkl/supervisor/grades',
            icon: faAward,
        },
        {
            title: 'Kunjungan Monitoring',
            href: '/pkl/supervisor/visits',
            icon: faUserCheck,
        },
        {
            title: 'Laporan Akhir PKL',
            href: '/pkl/reports',
            icon: faClipboardList,
        },
    ];

    // Modul PKL - Pembimbing Industri
    const pklIndustryItems: NavItemWithBadge[] = [
        {
            title: 'Siswa PKL Industri',
            href: '/pkl/industry/students',
            icon: faUsers,
        },
        {
            title: 'Validasi Presensi',
            href: '/pkl/industry/attendances',
            icon: faCalendarCheck,
        },
        {
            title: 'Validasi Jurnal PKL',
            href: '/pkl/industry/journals',
            icon: faUserCheck,
        },
        {
            title: 'Penilaian Industri (60%)',
            href: '/pkl/industry/grades',
            icon: faAward,
        },
    ];

    // PPDB - Admin
    const ppdbAdminItems: NavItemWithBadge[] = [
        {
            title: 'Gelombang & Kuota',
            href: '/ppdb/waves',
            icon: faLayerGroup,
        },
        {
            title: 'Daftar Pendaftar',
            href: '/ppdb/admin',
            icon: faClipboardList,
            badge:
                counts?.pending_ppdb && counts.pending_ppdb > 0
                    ? counts.pending_ppdb
                    : null,
        },
        {
            title: 'Pengumuman Hasil',
            href: '/ppdb/results',
            icon: faBullhorn,
        },
    ];

    // PPDB - Calon Siswa (applicant)
    const ppdbApplicantItems: NavItemWithBadge[] = [
        {
            title: 'Formulir Pendaftaran',
            href: '/ppdb/apply',
            icon: faClipboardList,
        },
        {
            title: 'Pengumuman Hasil',
            href: '/ppdb/results',
            icon: faBullhorn,
        },
    ];

    // Render individual nav items adhering to starter kit theme
    const renderNavItems = (items: NavItemWithBadge[]) => (
        <SidebarMenu className="space-y-1">
            {items.map((item) => {
                const active = isCurrentUrl(item.href);

                return (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                            asChild
                            isActive={active}
                            tooltip={{ children: item.title }}
                            className="font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[active=true]:bg-[#D2F442] data-[active=true]:font-bold data-[active=true]:text-[#16181D] data-[active=true]:shadow-xs"
                        >
                            <Link
                                href={item.href}
                                prefetch
                                title={item.title}
                                className="flex w-full min-w-0 items-center gap-2"
                            >
                                <FontAwesomeIcon
                                    icon={item.icon}
                                    className={`size-4 shrink-0 transition-colors ${
                                        active
                                            ? 'text-[#16181D]'
                                            : 'text-sidebar-foreground/70 group-hover/menu-button:text-sidebar-accent-foreground'
                                    }`}
                                />
                                <span className="min-w-0 flex-1 truncate">
                                    {item.title}
                                </span>
                                {item.badge !== undefined &&
                                    item.badge !== null && (
                                        <span
                                            aria-label={`${item.title}: ${item.badge}`}
                                            className={`inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-extrabold text-[#16181D] tabular-nums shadow-sm transition-colors group-data-[collapsible=icon]:hidden ${
                                                active
                                                    ? 'border border-[#16181D]/10 bg-[#B9D930]'
                                                    : 'bg-[#D2F442] dark:bg-[#D2F442]'
                                            }`}
                                        >
                                            {item.badge}
                                        </span>
                                    )}
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                );
            })}
        </SidebarMenu>
    );

    // Render group with perfectly aligned up/down arrows
    const renderGroup = (
        sectionKey: string,
        label: string,
        items: NavItemWithBadge[],
    ) => {
        if (items.length === 0) return null;
        const isOpen = openSections[sectionKey] ?? true;

        return (
            <SidebarGroup key={sectionKey} className="px-2 py-1">
                <SidebarGroupLabel asChild className="w-full">
                    <button
                        type="button"
                        onClick={() => toggleSection(sectionKey)}
                        className="group/header flex w-full cursor-pointer items-center justify-between px-2 py-1 text-xs font-bold tracking-wider text-sidebar-foreground/60 uppercase transition-colors group-data-[collapsible=icon]:hidden hover:text-sidebar-foreground"
                    >
                        <span>{label}</span>
                        <span className="flex size-5 items-center justify-center rounded-md text-sidebar-foreground/40 transition-colors group-hover/header:bg-sidebar-accent group-hover/header:text-sidebar-foreground">
                            <FontAwesomeIcon
                                icon={isOpen ? faChevronUp : faChevronDown}
                                className="size-2.5 transition-transform duration-200"
                            />
                        </span>
                    </button>
                </SidebarGroupLabel>

                {isOpen && <div className="mt-1">{renderNavItems(items)}</div>}
            </SidebarGroup>
        );
    };

    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            className="border-r border-sidebar-border/40"
        >
            {/* Header Brand */}
            <SidebarHeader className="border-b border-sidebar-border/40">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="hover:bg-transparent"
                        >
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            {/* Scrollable Nav Content */}
            <SidebarContent className="gap-1 py-2">
                {/* Menu Utama */}
                <SidebarGroup className="px-2 py-1">
                    <SidebarGroupLabel className="px-2 text-xs font-bold tracking-wider text-sidebar-foreground/60 uppercase">
                        Utama
                    </SidebarGroupLabel>
                    <div className="mt-1">{renderNavItems(mainItems)}</div>
                </SidebarGroup>

                {/* Master Data (Collapsible) */}
                {isAdmin && renderGroup('master', 'Master Data', masterItems)}

                {/* Manajemen PKL (Collapsible) */}
                {(isAdmin || isHeadmaster) &&
                    renderGroup('pkl-admin', 'Manajemen PKL', pklAdminItems)}
                {isStudent &&
                    renderGroup('pkl-student', 'Kegiatan PKL', pklStudentItems)}
                {isTeacher &&
                    renderGroup(
                        'pkl-teacher',
                        'Bimbingan PKL',
                        pklTeacherItems,
                    )}
                {isIndustry &&
                    renderGroup(
                        'pkl-industry',
                        'Evaluasi PKL',
                        pklIndustryItems,
                    )}

                {/* PPDB (Collapsible) */}
                {isAdmin &&
                    renderGroup('ppdb', 'Manajemen PPDB', ppdbAdminItems)}
                {isHeadmaster &&
                    renderGroup('ppdb', 'Monitoring PPDB', [
                        {
                            title: 'Daftar Pendaftar',
                            href: '/ppdb/admin',
                            icon: faClipboardList,
                        },
                        {
                            title: 'Pengumuman Hasil',
                            href: '/ppdb/results',
                            icon: faBullhorn,
                        },
                    ])}
                {isApplicant &&
                    renderGroup('ppdb', 'Portal PPDB', ppdbApplicantItems)}

                {/* Sistem & Pengaturan (Collapsible) */}
                {(isAdmin || isHeadmaster) &&
                    renderGroup('system', 'Sistem', [
                        ...(isAdmin
                            ? [
                                  {
                                      title: 'Akun & Role',
                                      href: '/master/users',
                                      icon: faUsers,
                                      badge:
                                          counts?.unassigned_accounts &&
                                          counts.unassigned_accounts > 0
                                              ? counts.unassigned_accounts
                                              : null,
                                  },
                                  {
                                      title: 'Pengaturan Sekolah',
                                      href: '/master/settings',
                                      icon: faGear,
                                  },
                              ]
                            : []),
                        {
                            title: 'Log Aktivitas',
                            href: '/master/activity-logs',
                            icon: faClockRotateLeft,
                        },
                    ])}
            </SidebarContent>

            {/* Footer User */}
            <SidebarFooter className="border-t border-sidebar-border/40">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
