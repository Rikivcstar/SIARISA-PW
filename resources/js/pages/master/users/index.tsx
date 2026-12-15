import { Head, Link, router, useForm } from '@inertiajs/react';
import { faMagnifyingGlass, faShieldHalved, faUserGear } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

interface RoleOption {
    name: string;
    label: string;
}

interface UserRow {
    id: number;
    name: string;
    email: string;
    roles: string[];
    is_current_user: boolean;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface UserPagination {
    data: UserRow[];
    links: PaginationLink[];
    total: number;
    from: number | null;
    to: number | null;
}

interface Props {
    users: UserPagination;
    roles: RoleOption[];
    filters: { search: string };
}

export default function UserRolesIndex({ users, roles, filters }: Props) {
    const [search, setSearch] = useState(filters.search);
    const [editingUser, setEditingUser] = useState<UserRow | null>(null);
    const roleForm = useForm<{ roles: string[] }>({ roles: [] });

    const submitSearch = (event: React.FormEvent) => {
        event.preventDefault();
        router.get('/master/users', { search }, { preserveState: true, replace: true });
    };

    const openRoleEditor = (user: UserRow) => {
        setEditingUser(user);
        roleForm.clearErrors();
        roleForm.setData({ roles: user.roles });
    };

    const toggleRole = (roleName: string) => {
        roleForm.setData('roles', roleForm.data.roles.includes(roleName)
            ? roleForm.data.roles.filter((role) => role !== roleName)
            : [...roleForm.data.roles, roleName]);
    };

    const saveRoles = (event: React.FormEvent) => {
        event.preventDefault();
        if (!editingUser) return;
        roleForm.put(`/master/users/${editingUser.id}/roles`, {
            preserveScroll: true,
            onSuccess: () => setEditingUser(null),
        });
    };

    const roleLabel = (name: string) => roles.find((role) => role.name === name)?.label ?? name;

    return (
        <>
            <Head title="Pengelolaan Akun & Role" />
            <main className="mx-auto w-full max-w-7xl space-y-6 p-5 sm:p-8">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-[#181A20] text-[#D2F442]">
                            <FontAwesomeIcon icon={faUserGear} className="size-5" />
                        </div>
                        <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">Pengelolaan Akun & Role</h1>
                        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                            Atur akses pengguna berdasarkan enam role yang tersedia di SIARISA.
                        </p>
                    </div>
                    <div className="flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-semibold text-muted-foreground">
                        <FontAwesomeIcon icon={faShieldHalved} className="text-emerald-600" />
                        Khusus administrator
                    </div>
                </header>

                <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
                    <div className="flex flex-col gap-4 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="font-bold text-foreground">Akun pengguna</h2>
                            <p className="mt-1 text-xs text-muted-foreground">Role menentukan menu dan tindakan yang dapat diakses akun.</p>
                        </div>
                        <form onSubmit={submitSearch} className="flex w-full gap-2 sm:max-w-sm">
                            <div className="relative flex-1">
                                <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                                <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama atau email" className="pl-9" />
                            </div>
                            <button type="submit" className="rounded-xl bg-[#181A20] px-4 py-2 text-sm font-bold text-[#D2F442]">Cari</button>
                        </form>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px] text-left text-sm">
                            <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                                <tr>
                                    <th className="px-5 py-3 font-bold">Pengguna</th>
                                    <th className="px-5 py-3 font-bold">Role aktif</th>
                                    <th className="px-5 py-3 text-right font-bold">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {users.data.length === 0 ? (
                                    <tr><td colSpan={3} className="px-5 py-12 text-center text-muted-foreground">Tidak ada akun yang cocok dengan pencarian.</td></tr>
                                ) : users.data.map((user) => (
                                    <tr key={user.id} className="align-top">
                                        <td className="px-5 py-4">
                                            <div className="font-bold text-foreground">{user.name}{user.is_current_user && <span className="ml-2 text-xs font-medium text-muted-foreground">(Anda)</span>}</div>
                                            <div className="mt-1 text-xs text-muted-foreground">{user.email}</div>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex flex-wrap gap-1.5">
                                                {user.roles.length > 0 ? user.roles.map((role) => (
                                                    <span key={role} className="rounded-full bg-[#D2F442]/25 px-2.5 py-1 text-xs font-semibold text-foreground">{roleLabel(role)}</span>
                                                )) : <span className="text-xs text-amber-700">Belum memiliki role</span>}
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            <button type="button" onClick={() => openRoleEditor(user)} disabled={user.is_current_user}
                                                className="rounded-xl border border-border px-3 py-2 text-xs font-bold text-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50">
                                                Atur Role
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-col gap-3 border-t border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs text-muted-foreground">Menampilkan {users.from ?? 0}–{users.to ?? 0} dari {users.total} akun</p>
                        <nav className="flex flex-wrap gap-1" aria-label="Navigasi halaman akun">
                            {users.links.map((link, index) => {
                                const label = link.label.replace(/&laquo;|&raquo;/g, '').trim();
                                return link.url ? (
                                    <Link key={`${index}-${label}`} href={link.url} preserveState
                                        className={`rounded-lg border px-2.5 py-1.5 text-xs ${link.active ? 'border-[#181A20] bg-[#181A20] text-[#D2F442]' : 'border-border text-muted-foreground hover:bg-muted'}`}>
                                        {label}
                                    </Link>
                                ) : <span key={`${index}-${label}`} className="rounded-lg border border-border px-2.5 py-1.5 text-xs text-muted-foreground/50">{label}</span>;
                            })}
                        </nav>
                    </div>
                </section>
            </main>

            <Dialog open={editingUser !== null} onOpenChange={(open) => !open && setEditingUser(null)}>
                <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-black">Atur role akun</DialogTitle>
                        <DialogDescription>
                            {editingUser ? `Pilih akses yang sesuai untuk ${editingUser.name}.` : 'Pilih role untuk akun.'} Perubahan role langsung memengaruhi hak akses akun.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={saveRoles} className="space-y-4">
                        <div className="space-y-2">
                            {roles.map((role) => {
                                const checked = roleForm.data.roles.includes(role.name);
                                return (
                                    <label key={role.name} htmlFor={`role-${role.name}`} className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3 transition ${checked ? 'border-foreground/30 bg-muted/60' : 'border-border hover:bg-muted/30'}`}>
                                        <input id={`role-${role.name}`} type="checkbox" checked={checked} onChange={() => toggleRole(role.name)} className="mt-1 size-4 accent-[#181A20]" />
                                        <span>
                                            <span className="block text-sm font-bold text-foreground">{role.label}</span>
                                            <span className="mt-0.5 block text-xs text-muted-foreground">{role.name}</span>
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                        {roleForm.errors.roles && <p className="text-sm font-medium text-destructive">{roleForm.errors.roles}</p>}
                        {roleForm.errors['roles.0'] && <p className="text-sm font-medium text-destructive">{roleForm.errors['roles.0']}</p>}
                        <DialogFooter className="gap-2 pt-2">
                            <button type="button" onClick={() => setEditingUser(null)} className="rounded-xl border border-border px-4 py-2.5 text-sm font-bold">Batal</button>
                            <button type="submit" disabled={roleForm.processing || roleForm.data.roles.length === 0} className="rounded-xl bg-[#181A20] px-4 py-2.5 text-sm font-bold text-[#D2F442] disabled:opacity-50">
                                {roleForm.processing ? 'Menyimpan…' : 'Simpan Role'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
