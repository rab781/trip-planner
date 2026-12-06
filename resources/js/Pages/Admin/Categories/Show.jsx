import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { AdminLinkButton, DetailItem, DetailList, PageHeader, Section } from '../Partials/AdminUI';

export default function Show({ category }) {
    const destinations = category.destinations || [];

    return (
        <AdminLayout>
            <Head title={category.name} />

            <div className="mx-auto max-w-4xl space-y-6">
                <PageHeader
                    back={{ href: route('admin.categories.index'), label: 'Kembali' }}
                    leading={
                        <span
                            aria-hidden="true"
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-secondary text-2xl"
                        >
                            {category.icon || '📍'}
                        </span>
                    }
                    title={category.name}
                    action={
                        <AdminLinkButton href={route('admin.categories.edit', category.id)}>
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Edit
                        </AdminLinkButton>
                    }
                />

                <Section title="Informasi Kategori">
                    <DetailList>
                        <DetailItem label="Nama">{category.name}</DetailItem>
                        <DetailItem label="Jumlah Destinasi">{category.destinations_count || 0} destinasi</DetailItem>
                        {category.description && (
                            <DetailItem label="Deskripsi" className="sm:col-span-2">
                                <span className="whitespace-pre-line">{category.description}</span>
                            </DetailItem>
                        )}
                    </DetailList>
                </Section>

                <Section title={`Destinasi dalam Kategori Ini (${destinations.length})`}>
                    {destinations.length > 0 ? (
                        <ul className="divide-y divide-secondary">
                            {destinations.map((destination) => (
                                <li key={destination.id}>
                                    <Link
                                        href={route('admin.destinations.show', destination.id)}
                                        className="-mx-3 flex min-h-10 items-center justify-between gap-4 rounded-control px-3 py-3 transition-colors hover:bg-secondary/40"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-medium text-headline">{destination.name}</p>
                                            <p className="text-sm text-paragraph">{destination.zone?.name}</p>
                                        </div>
                                        <svg className="h-5 w-5 shrink-0 text-paragraph" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="py-4 text-center text-paragraph">Belum ada destinasi di kategori ini</p>
                    )}
                </Section>
            </div>
        </AdminLayout>
    );
}
