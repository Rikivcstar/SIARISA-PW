import { router } from '@inertiajs/react';
import { faBell, faCheckDouble } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useCallback, useEffect, useState } from 'react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface NotificationItem {
    id: string;
    title: string;
    message: string;
    url: string;
    category: string;
    tone: string;
    read_at: string | null;
    created_at: string;
}

const TONE_DOT: Record<string, string> = {
    success: 'bg-[#D2F442]',
    warning: 'bg-amber-400',
    danger: 'bg-[#FF6B4A]',
    info: 'bg-sky-400',
};

export function NotificationBell() {
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = useCallback(async () => {
        try {
            const res = await fetch('/notifications', {
                headers: { Accept: 'application/json' },
            });
            if (!res.ok) return;
            const json = await res.json();
            setNotifications(json.notifications ?? []);
            setUnreadCount(json.unread_count ?? 0);
        } catch {
            // Abaikan error jaringan sementara saat polling
        }
    }, []);

    useEffect(() => {
        void fetchNotifications();
        const interval = setInterval(() => {
            if (document.visibilityState === 'visible') {
                void fetchNotifications();
            }
        }, 15000);

        const onFocus = () => void fetchNotifications();
        window.addEventListener('focus', onFocus);

        return () => {
            clearInterval(interval);
            window.removeEventListener('focus', onFocus);
        };
    }, [fetchNotifications]);

    const getCsrfHeaders = (): Record<string, string> => {
        const metaToken = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content;
        const xsrfMatch = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
        const headers: Record<string, string> = { Accept: 'application/json' };
        if (metaToken) {
            headers['X-CSRF-TOKEN'] = metaToken;
        } else if (xsrfMatch) {
            headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrfMatch[1]);
        }
        return headers;
    };

    const handleNotificationClick = async (item: NotificationItem) => {
        if (!item.read_at) {
            try {
                await fetch(`/notifications/${item.id}/read`, {
                    method: 'POST',
                    headers: getCsrfHeaders(),
                });
                setUnreadCount((c) => Math.max(0, c - 1));
                setNotifications((prev) =>
                    prev.map((n) => (n.id === item.id ? { ...n, read_at: new Date().toISOString() } : n)),
                );
            } catch {
                // ignore
            }
        }
        router.visit(item.url);
    };

    const handleMarkAllRead = async () => {
        try {
            await fetch('/notifications/read-all', {
                method: 'POST',
                headers: getCsrfHeaders(),
            });
            setUnreadCount(0);
            setNotifications((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })));
        } catch {
            // ignore
        }
    };

    return (
        <DropdownMenu modal={false} onOpenChange={(open) => open && void fetchNotifications()}>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    aria-label="Notifikasi"
                    className="relative flex size-9 items-center justify-center rounded-xl border border-border bg-card text-foreground hover:bg-muted transition-colors cursor-pointer"
                >
                    <FontAwesomeIcon icon={faBell} className="size-4" />
                    {unreadCount > 0 && (
                        <span className="absolute -right-1 -top-1 flex min-w-4 h-4 items-center justify-center rounded-full bg-[#FF6B4A] px-1 text-[10px] font-black text-white">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-80 sm:w-96 rounded-2xl p-1.5 shadow-xl">
                <div className="flex items-center justify-between px-2.5 py-2">
                    <DropdownMenuLabel className="p-0 text-xs font-black uppercase tracking-wider text-foreground">
                        Notifikasi ({unreadCount})
                    </DropdownMenuLabel>
                    {unreadCount > 0 && (
                        <button
                            type="button"
                            onClick={() => void handleMarkAllRead()}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-[#D2F442] hover:underline cursor-pointer"
                        >
                            <FontAwesomeIcon icon={faCheckDouble} className="size-3" />
                            <span>Tandai dibaca</span>
                        </button>
                    )}
                </div>
                <DropdownMenuSeparator />

                <div className="max-h-80 overflow-y-auto space-y-1 py-1">
                    {notifications.length === 0 ? (
                        <div className="py-8 text-center text-xs text-muted-foreground">
                            Belum ada notifikasi baru.
                        </div>
                    ) : (
                        notifications.map((item) => (
                            <DropdownMenuItem
                                key={item.id}
                                onClick={() => void handleNotificationClick(item)}
                                className={`flex items-start gap-2.5 rounded-xl p-2.5 cursor-pointer ${
                                    item.read_at ? 'opacity-65' : 'bg-muted/40'
                                }`}
                            >
                                <span
                                    className={`mt-1.5 size-2 shrink-0 rounded-full ${
                                        TONE_DOT[item.tone] ?? 'bg-sky-400'
                                    }`}
                                />
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="truncate text-xs font-extrabold text-foreground">
                                            {item.title}
                                        </span>
                                        <span className="shrink-0 text-[10px] text-muted-foreground">
                                            {item.created_at}
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5">
                                        {item.message}
                                    </p>
                                </div>
                            </DropdownMenuItem>
                        ))
                    )}
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
