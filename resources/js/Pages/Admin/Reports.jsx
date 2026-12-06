import { Head } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    DataTable,
    PageHeader,
    Section,
    TableBody,
    TableEmpty,
    TableRow,
    Td,
    Th,
} from './Partials/AdminUI';

const rankClass = 'bg-secondary text-headline';

export default function Reports({ data }) {
    const topUsers = data?.users_with_most_itineraries || [];
    const popular = data?.popular_destinations || [];
    const perDestination = data?.itineraries_per_destination || [];

    // Salinan agar data props tidak diurutkan di tempat
    const rankedDestinations = [...perDestination]
        .sort((a, b) => b.itinerary_items_count - a.itinerary_items_count)
        .slice(0, 10);
    const maxCount = Math.max(0, ...perDestination.map((d) => d.itinerary_items_count));

    return (
        <AdminLayout>
            <Head title="Laporan" />

            <div className="space-y-8">
                <PageHeader title="Laporan" description="Statistik dan analisis penggunaan Trip Planner" />

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <Section title="Pengguna Aktif">
                        <div className="flex flex-col items-center py-6 text-center">
                            <p className="text-h1 font-bold tabular-nums text-button">
                                {data?.active_users_last_month || 0}
                            </p>
                            <p className="mt-2 text-sm text-paragraph">pengguna aktif bulan ini</p>
                        </div>
                    </Section>

                    <Section title="Top Pengguna">
                        {topUsers.length > 0 ? (
                            <ol className="divide-y divide-secondary">
                                {topUsers.map((user, index) => (
                                    <li key={user.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span
                                                aria-hidden="true"
                                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${rankClass}`}
                                            >
                                                {index + 1}
                                            </span>
                                            <span className="truncate font-medium text-headline">{user.name}</span>
                                        </div>
                                        <span className="shrink-0 text-sm tabular-nums text-paragraph">
                                            {user.itineraries_count} trip
                                        </span>
                                    </li>
                                ))}
                            </ol>
                        ) : (
                            <p className="py-4 text-center text-paragraph">Belum ada data</p>
                        )}
                    </Section>

                    <Section title="Destinasi Terpopuler" className="lg:col-span-2">
                        {popular.length > 0 ? (
                            <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                                {popular.map((item, index) => (
                                    <li
                                        key={item.destination_id}
                                        className="flex items-center gap-3 rounded-control border border-secondary p-3"
                                    >
                                        <span
                                            aria-hidden="true"
                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${rankClass}`}
                                        >
                                            {index + 1}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium text-headline">
                                                {item.destination?.name || 'Unknown'}
                                            </p>
                                            <p className="text-xs text-paragraph">{item.total} kunjungan</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        ) : (
                            <p className="py-8 text-center text-paragraph">Belum ada data destinasi populer</p>
                        )}
                    </Section>

                    <div className="space-y-3 lg:col-span-2">
                        <h2 className="text-h4 text-headline">Itinerary per Destinasi</h2>
                        {rankedDestinations.length > 0 ? (
                            <DataTable label="Itinerary per destinasi">
                                <thead>
                                    <tr className="border-b border-secondary">
                                        <Th>Destinasi</Th>
                                        <Th align="right">Jumlah Itinerary</Th>
                                        <Th>Popularitas</Th>
                                    </tr>
                                </thead>
                                <TableBody>
                                    {rankedDestinations.map((dest) => {
                                        const percentage =
                                            maxCount > 0 ? (dest.itinerary_items_count / maxCount) * 100 : 0;

                                        return (
                                            <TableRow key={dest.id}>
                                                <Td className="font-medium text-headline">{dest.name}</Td>
                                                <Td align="right" className="tabular-nums">
                                                    {dest.itinerary_items_count}
                                                </Td>
                                                <Td className="min-w-[10rem]">
                                                    <div
                                                        role="meter"
                                                        aria-label={`Popularitas ${dest.name}`}
                                                        aria-valuemin={0}
                                                        aria-valuemax={maxCount}
                                                        aria-valuenow={dest.itinerary_items_count}
                                                        className="h-2 w-full overflow-hidden rounded-full bg-secondary"
                                                    >
                                                        <div
                                                            className="h-2 rounded-full bg-button"
                                                            style={{ width: `${percentage}%` }}
                                                        />
                                                    </div>
                                                </Td>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </DataTable>
                        ) : (
                            <DataTable label="Itinerary per destinasi">
                                <TableBody>
                                    <TableEmpty colSpan={3}>Belum ada data</TableEmpty>
                                </TableBody>
                            </DataTable>
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
