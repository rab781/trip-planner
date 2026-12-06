import { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Button from '@/Components/UI/Button';
import Card, { CardBody } from '@/Components/UI/Card';
import Input from '@/Components/UI/Input';
import {
    Badge,
    DataTable,
    Flash,
    Pagination,
    PageHeader,
    RowAction,
    RowButton,
    TableBody,
    TableEmpty,
    TableRow,
    Td,
    Th,
} from '../Partials/AdminUI';

const formatDate = (value) =>
    new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

export default function Index({ users, filters }) {
    const { flash, auth } = usePage().props;
    const [search, setSearch] = useState(filters?.search || '');

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('admin.users.index'), { search }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleToggleRole = (userId, userName, currentRole) => {
        const newRole = currentRole === 'admin' ? 'user' : 'admin';
        if (confirm(`Ubah role ${userName} menjadi ${newRole}?`)) {
            router.patch(route('admin.users.toggle-role', userId));
        }
    };

    const rows = users?.data || [];

    return (
        <AdminLayout>
            <Head title="Kelola Pengguna" />

            <div className="space-y-6">
                <PageHeader title="Pengguna" description="Kelola semua pengguna terdaftar" />

                <Flash flash={flash} />

                <Card>
                    <CardBody className="py-4">
                        <form onSubmit={handleSearch} className="flex flex-col gap-4 sm:flex-row sm:items-end">
                            <div className="flex-1">
                                <Input
                                    aria-label="Cari nama atau email"
                                    type="search"
                                    placeholder="Cari nama atau email..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                            <Button type="submit" variant="secondary" className="w-full sm:w-auto">
                                Cari
                            </Button>
                        </form>
                    </CardBody>
                </Card>

                <DataTable
                    label="Daftar pengguna"
                    footer={<Pagination paginator={users} noun="pengguna" />}
                >
                    <thead>
                        <tr className="border-b border-secondary">
                            <Th>Pengguna</Th>
                            <Th>Role</Th>
                            <Th>Itineraries</Th>
                            <Th>Bergabung</Th>
                            <Th align="right">Aksi</Th>
                        </tr>
                    </thead>
                    <TableBody>
                        {rows.length > 0 ? (
                            rows.map((user) => (
                                <TableRow key={user.id}>
                                    <Td>
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span
                                                aria-hidden="true"
                                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary font-semibold text-button"
                                            >
                                                {user.name?.charAt(0).toUpperCase()}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="font-medium text-headline">{user.name}</p>
                                                <p className="max-w-xs truncate text-sm text-paragraph">{user.email}</p>
                                            </div>
                                        </div>
                                    </Td>
                                    <Td>
                                        <Badge tone={user.role === 'admin' ? 'brand' : 'neutral'}>
                                            {user.role === 'admin' ? 'Admin' : 'User'}
                                        </Badge>
                                    </Td>
                                    <Td className="tabular-nums">{user.itineraries_count || 0} trip</Td>
                                    <Td className="tabular-nums">{formatDate(user.created_at)}</Td>
                                    <Td align="right">
                                        <div className="flex items-center justify-end gap-1">
                                            <RowAction href={route('admin.users.show', user.id)} label={`Lihat detail ${user.name}`}>
                                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                            </RowAction>
                                            {user.id !== auth?.user?.id && (
                                                <RowButton
                                                    label={user.role === 'admin' ? `Jadikan User: ${user.name}` : `Jadikan Admin: ${user.name}`}
                                                    onClick={() => handleToggleRole(user.id, user.name, user.role)}
                                                >
                                                    {user.role === 'admin' ? (
                                                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                                                        </svg>
                                                    ) : (
                                                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                                        </svg>
                                                    )}
                                                </RowButton>
                                            )}
                                        </div>
                                    </Td>
                                </TableRow>
                            ))
                        ) : (
                            <TableEmpty colSpan={5}>Tidak ada pengguna ditemukan</TableEmpty>
                        )}
                    </TableBody>
                </DataTable>
            </div>
        </AdminLayout>
    );
}
