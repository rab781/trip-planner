import { Head } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Card from '@/Components/UI/Card';
import { AdminLinkButton, Badge, DetailItem, DetailList, PageHeader, Section } from '../Partials/AdminUI';

export default function Show({ destination }) {
    const hasCoordinates = destination.latitude && destination.longitude;

    return (
        <AdminLayout>
            <Head title={destination.name} />

            <div className="mx-auto max-w-4xl space-y-6">
                <PageHeader
                    back={{ href: route('admin.destinations.index'), label: 'Kembali' }}
                    title={destination.name}
                    description={[destination.zone?.name, destination.category?.name].filter(Boolean).join(' • ')}
                    action={
                        <AdminLinkButton href={route('admin.destinations.edit', destination.id)}>
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Edit
                        </AdminLinkButton>
                    }
                />

                <Card className="overflow-hidden">
                    {destination.thumbnail_url && (
                        <img
                            src={destination.thumbnail_url}
                            alt={destination.name}
                            className="h-56 w-full object-cover sm:h-64"
                        />
                    )}
                    <div className="space-y-5 p-5 sm:p-6">
                        <h2 className="text-h4 text-headline">Informasi</h2>
                        <DetailList>
                            <DetailItem label="Alamat" className="sm:col-span-2">{destination.address}</DetailItem>
                            <DetailItem label="Koordinat">{destination.latitude}, {destination.longitude}</DetailItem>
                            <DetailItem label="Zona">{destination.zone?.name || '-'}</DetailItem>
                            <DetailItem label="Kategori">
                                {destination.category?.name ? <Badge tone="brand">{destination.category.name}</Badge> : '-'}
                            </DetailItem>
                            {destination.description && (
                                <DetailItem label="Deskripsi" className="sm:col-span-2">
                                    <span className="whitespace-pre-line">{destination.description}</span>
                                </DetailItem>
                            )}
                        </DetailList>
                    </div>
                </Card>

                <Section title={`Varian Tiket (${destination.ticket_variants?.length || 0})`}>
                    {destination.ticket_variants?.length > 0 ? (
                        <ul className="divide-y divide-secondary">
                            {destination.ticket_variants.map((variant) => (
                                <li key={variant.id} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                                    <div className="min-w-0">
                                        <p className="font-medium text-headline">{variant.name}</p>
                                        {variant.description && (
                                            <p className="text-sm text-paragraph">{variant.description}</p>
                                        )}
                                    </div>
                                    <span className="shrink-0 font-display text-lg font-semibold tabular-nums text-headline">
                                        Rp {Number(variant.price).toLocaleString('id-ID')}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="py-4 text-center text-paragraph">Belum ada varian tiket</p>
                    )}
                </Section>

                {hasCoordinates && (
                    <Section title="Lokasi">
                        <div className="aspect-video overflow-hidden rounded-control border border-secondary bg-secondary/40">
                            <iframe
                                src={`https://www.openstreetmap.org/export/embed.html?bbox=${destination.longitude - 0.01}%2C${destination.latitude - 0.01}%2C${destination.longitude + 0.01}%2C${destination.latitude + 0.01}&layer=mapnik&marker=${destination.latitude}%2C${destination.longitude}`}
                                className="h-full w-full border-0"
                                title={`Peta lokasi ${destination.name}`}
                            />
                        </div>
                        <div className="mt-3 flex justify-center">
                            <a
                                href={`https://www.google.com/maps?q=${destination.latitude},${destination.longitude}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-10 items-center text-sm font-semibold text-button underline-offset-4 hover:underline"
                            >
                                Buka di Google Maps <span aria-hidden="true" className="ms-1">→</span>
                            </a>
                        </div>
                    </Section>
                )}
            </div>
        </AdminLayout>
    );
}
