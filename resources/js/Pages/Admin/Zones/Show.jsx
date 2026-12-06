import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { AdminLinkButton, DetailItem, DetailList, PageHeader, Section } from '../Partials/AdminUI';

export default function Show({ zone }) {
    const hasCoordinates = zone.center_latitude && zone.center_longitude;

    return (
        <AdminLayout>
            <Head title={zone.name} />

            <div className="mx-auto max-w-4xl space-y-6">
                <PageHeader
                    back={{ href: route('admin.zones.index'), label: 'Kembali' }}
                    title={zone.name}
                    description={zone.city?.name}
                    action={
                        <AdminLinkButton href={route('admin.zones.edit', zone.id)}>
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Edit
                        </AdminLinkButton>
                    }
                />

                <Section title="Informasi Zona">
                    <DetailList>
                        <DetailItem label="Nama">{zone.name}</DetailItem>
                        <DetailItem label="Kota">{zone.city?.name || '-'}</DetailItem>
                        <DetailItem label="Jumlah Destinasi">{zone.destinations_count || 0} destinasi</DetailItem>
                        <DetailItem label="Koordinat Pusat">
                            <span className="font-mono text-sm">
                                {hasCoordinates ? `${zone.center_latitude}, ${zone.center_longitude}` : '-'}
                            </span>
                        </DetailItem>
                        {zone.description && (
                            <DetailItem label="Deskripsi" className="sm:col-span-2">
                                <span className="whitespace-pre-line">{zone.description}</span>
                            </DetailItem>
                        )}
                    </DetailList>
                </Section>

                {hasCoordinates && (
                    <Section title="Lokasi">
                        <div className="aspect-video overflow-hidden rounded-control border border-secondary bg-secondary/40">
                            <iframe
                                src={`https://www.openstreetmap.org/export/embed.html?bbox=${zone.center_longitude - 0.05}%2C${zone.center_latitude - 0.05}%2C${zone.center_longitude + 0.05}%2C${zone.center_latitude + 0.05}&layer=mapnik&marker=${zone.center_latitude}%2C${zone.center_longitude}`}
                                className="h-full w-full border-0"
                                title={`Peta zona ${zone.name}`}
                            />
                        </div>
                    </Section>
                )}

                <Section title={`Destinasi di Zona Ini (${zone.destinations?.length || 0})`}>
                    {zone.destinations?.length > 0 ? (
                        <ul className="divide-y divide-secondary">
                            {zone.destinations.map((destination) => (
                                <li key={destination.id}>
                                    <Link
                                        href={route('admin.destinations.show', destination.id)}
                                        className="flex min-h-10 items-center justify-between gap-4 rounded-control px-3 py-3 transition-colors hover:bg-secondary/40 -mx-3"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-medium text-headline">{destination.name}</p>
                                            <p className="text-sm text-paragraph">{destination.category?.name}</p>
                                        </div>
                                        <svg className="h-5 w-5 shrink-0 text-paragraph" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="py-4 text-center text-paragraph">Belum ada destinasi di zona ini</p>
                    )}
                </Section>
            </div>
        </AdminLayout>
    );
}
