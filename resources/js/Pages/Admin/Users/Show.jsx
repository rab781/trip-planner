import { Head } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Card from '@/Components/UI/Card';
import {
    Badge,
    DataTable,
    DetailItem,
    DetailList,
    PageHeader,
    TableBody,
    TableEmpty,
    TableRow,
    Td,
    Th,
} from '../Partials/AdminUI';

const formatLong = (value) =>
    new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

const statusTone = (status) => {
    if (status === 'completed') return 'success';
    if (status === 'active') return 'info';
    return 'neutral';
};

export default function Show({ user }) {
    const itineraries = user.itineraries || [];

    const stats = [
        { label: 'Total Itinerary', value: user.itineraries_count || 0 },
        { label: 'Trip Selesai', value: itineraries.filter((i) => i.status === 'completed').length },
        { label: 'Draft', value: itineraries.filter((i) => i.status === 'draft').length },
    ];

    return (
        <AdminLayout>
            <Head title={`User: ${user.name}`} />

            <div className="mx-auto max-w-4xl space-y-6">
                <PageHeader
                    back={{ href: route('admin.users.index'), label: 'Kembali' }}
                    title={user.name}
                    description={user.email}
                />

                <Card className="p-5 sm:p-6">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                        <span
                            aria-hidden="true"
                            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-secondary text-2xl font-bold text-button"
                        >
                            {user.name?.charAt(0).toUpperCase()}
                        </span>
                        <DetailList>
                            <DetailItem label="Role">
                                <Badge tone={user.role === 'admin' ? 'brand' : 'neutral'}>
                                    {user.role === 'admin' ? 'Admin' : 'User'}
                                </Badge>
                            </DetailItem>
                            <DetailItem label="Bergabung sejak">{formatLong(user.created_at)}</DetailItem>
                        </DetailList>
                    </div>
                </Card>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {stats.map((stat) => (
                        <Card key={stat.label} className="p-5 text-center">
                            <p className="text-h2 font-bold tabular-nums text-headline">{stat.value}</p>
                            <p className="mt-1 text-sm text-paragraph">{stat.label}</p>
                        </Card>
                    ))}
                </div>

                <section aria-labelledby="recent-itineraries" className="space-y-3">
                    <h2 id="recent-itineraries" className="text-h4 text-headline">Itinerary Terbaru</h2>
                <DataTable label="Itinerary terbaru">
                    <thead>
                        <tr className="border-b border-secondary">
                            <Th>Itinerary</Th>
                            <Th>Periode</Th>
                            <Th>Status</Th>
                        </tr>
                    </thead>
                    <TableBody>
                        {itineraries.length > 0 ? (
                            itineraries.slice(0, 5).map((itinerary) => (
                                <TableRow key={itinerary.id}>
                                    <Td className="font-medium text-headline">{itinerary.title}</Td>
                                    <Td className="tabular-nums">
                                        {new Date(itinerary.start_date).toLocaleDateString('id-ID')} –{' '}
                                        {new Date(itinerary.end_date).toLocaleDateString('id-ID')}
                                    </Td>
                                    <Td>
                                        <Badge tone={statusTone(itinerary.status)}>{itinerary.status}</Badge>
                                    </Td>
                                </TableRow>
                            ))
                        ) : (
                            <TableEmpty colSpan={3}>Belum ada itinerary</TableEmpty>
                        )}
                    </TableBody>
                </DataTable>
                </section>
            </div>
        </AdminLayout>
    );
}
