import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    Badge,
    DataTable,
    PageHeader,
    StatCard,
    TableBody,
    TableEmpty,
    TableRow,
    Td,
    Th,
} from './Partials/AdminUI';

const icons = {
    users: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
    ),
    itinerary: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
    ),
    destinations: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
    ),
};

const quickActionIcon = (d) => (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={d} />
    </svg>
);

const quickActions = [
    { label: 'Tambah Destinasi', href: 'admin.destinations.create', icon: 'M12 4v16m8-8H4' },
    { label: 'Tambah Kategori', href: 'admin.categories.create', icon: 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z' },
    { label: 'Tambah Zona', href: 'admin.zones.create', icon: 'M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7' },
    { label: 'Lihat Laporan', href: 'admin.reports', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
];

const formatDate = (value) =>
    new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

export default function Dashboard({ auth, stats }) {
    const statCards = [
        {
            label: 'Total Pengguna',
            value: (stats?.total_users || 0).toLocaleString('id-ID'),
            icon: icons.users,
            href: route('admin.users.index'),
        },
        {
            label: 'Total Itinerary',
            value: (stats?.total_itineraries || 0).toLocaleString('id-ID'),
            icon: icons.itinerary,
            href: null,
        },
        {
            label: 'Total Destinasi',
            value: (stats?.total_destinations || 0).toLocaleString('id-ID'),
            icon: icons.destinations,
            href: route('admin.destinations.index'),
        },
    ];

    const recentUsers = stats?.recent_users || [];

    return (
        <AdminLayout>
            <Head title="Admin Dashboard" />

            <div className="space-y-8">
                <PageHeader
                    title={`Selamat Datang, ${auth?.user?.name || 'Admin'}!`}
                    description="Kelola destinasi, pengguna, dan pantau aktivitas trip planner."
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                    {statCards.map((stat) => (
                        <StatCard key={stat.label} label={stat.label} value={stat.value} icon={stat.icon} href={stat.href} />
                    ))}
                </div>

                <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="text-h4 text-headline">Pengguna Terbaru</h2>
                        <Link
                            href={route('admin.users.index')}
                            className="inline-flex h-10 items-center text-sm font-semibold text-button underline-offset-4 hover:underline"
                        >
                            Lihat semua
                        </Link>
                    </div>
                    <DataTable label="Pengguna terbaru">
                        <thead>
                            <tr className="border-b border-secondary">
                                <Th>Nama</Th>
                                <Th>Email</Th>
                                <Th>Role</Th>
                                <Th>Bergabung</Th>
                            </tr>
                        </thead>
                        <TableBody>
                            {recentUsers.length > 0 ? (
                                recentUsers.map((user) => (
                                    <TableRow key={user.id}>
                                        <Td className="font-medium text-headline">{user.name}</Td>
                                        <Td className="break-all">{user.email}</Td>
                                        <Td>
                                            <Badge tone={user.role === 'admin' ? 'brand' : 'neutral'}>{user.role}</Badge>
                                        </Td>
                                        <Td className="tabular-nums">{formatDate(user.created_at)}</Td>
                                    </TableRow>
                                ))
                            ) : (
                                <TableEmpty colSpan={4}>Belum ada pengguna</TableEmpty>
                            )}
                        </TableBody>
                    </DataTable>
                </div>

                <section aria-labelledby="quick-actions" className="space-y-3">
                    <h2 id="quick-actions" className="text-h4 text-headline">Aksi Cepat</h2>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                        {quickActions.map((action) => (
                            <Link
                                key={action.label}
                                href={route(action.href)}
                                className="flex min-h-[7.5rem] flex-col items-center justify-center gap-3 rounded-card border border-secondary p-4 text-center text-sm font-medium text-headline transition-colors duration-200 hover:border-button hover:bg-secondary/40"
                            >
                                <span className="text-button">{quickActionIcon(action.icon)}</span>
                                {action.label}
                            </Link>
                        ))}
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}
