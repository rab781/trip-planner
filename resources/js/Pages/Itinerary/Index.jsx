import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Alert from '@/Components/UI/Alert';
import Card, { CardBody, CardFooter } from '@/Components/UI/Card';
import EmptyStateIllustration from '@/Components/Illustrations/EmptyStateIllustration';
import { PlusIcon, MapPinIcon, CalendarDaysIcon, TruckIcon, UsersIcon, TrashIcon } from '@heroicons/react/24/outline';

// Tautan yang tampil seperti tombol (sama dengan Dashboard dan Welcome).
const linkButton =
    'inline-flex h-10 items-center justify-center gap-2 rounded-control bg-button px-4 text-sm font-semibold text-button-text transition-colors duration-200 hover:bg-button/90 active:bg-button/80';
const linkButtonLg =
    'inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control bg-button px-6 text-base font-semibold text-button-text transition-colors duration-200 hover:bg-button/90 active:bg-button/80';

/**
 * Itinerary Index: grid kartu rencana dengan total budget dan aksi hapus.
 */
export default function Index({ itineraries = [] }) {
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const getDaysDiff = (start, end) => {
        const startDate = new Date(start);
        const endDate = new Date(end);
        return Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
    };

    const [deleteError, setDeleteError] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const handleDelete = async (itinerary) => {
        if (!confirm(`Yakin ingin menghapus rencana "${itinerary.title}"? Semua destinasi di dalamnya ikut terhapus.`)) return;

        setDeleteError(null);
        setDeletingId(itinerary.id);

        try {
            const response = await fetch(`/api/itineraries/${itinerary.id}`, {
                method: 'DELETE',
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
                },
                credentials: 'same-origin',
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            router.reload({ only: ['itineraries'] });
        } catch (error) {
            console.error('Error deleting itinerary:', error);
            setDeleteError(`Rencana "${itinerary.title}" gagal dihapus. Coba lagi.`);
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="Rencana Perjalanan" />

            <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
                <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                    <div className="max-w-2xl">
                        <h1 className="text-h2 text-headline">Rencana perjalanan</h1>
                        <p className="mt-2 text-paragraph">
                            Kelola semua rencana perjalananmu di satu tempat. Susun itinerary ke Bandung dan pantau total biayanya.
                        </p>
                    </div>
                    {itineraries.length > 0 && (
                        <Link href={route('itineraries.create')} className={linkButtonLg}>
                            <PlusIcon className="h-5 w-5" aria-hidden="true" />
                            Buat rencana baru
                        </Link>
                    )}
                </header>

                {itineraries.length === 0 ? (
                    <Card className="mx-auto max-w-2xl">
                        <CardBody className="flex flex-col items-center py-10 text-center">
                            <div className="mb-6 w-48 max-w-full">
                                <EmptyStateIllustration />
                            </div>
                            <h2 className="text-h4 text-headline">Belum ada rencana perjalanan</h2>
                            <p className="mb-6 mt-2 max-w-md text-paragraph">
                                Mulai susun itinerary ke Bandung sekarang juga.
                            </p>
                            <Link href={route('itineraries.create')} className={linkButtonLg}>
                                <PlusIcon className="h-5 w-5" aria-hidden="true" />
                                Mulai rencana pertama
                            </Link>
                        </CardBody>
                    </Card>
                ) : (
                    <>
                        {deleteError && <Alert>{deleteError}</Alert>}

                        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {itineraries.map((itinerary) => (
                                <li key={itinerary.id} className="group relative">
                                    <Card className="flex h-full flex-col transition-colors duration-200 hover:border-button">
                                        <CardBody className="flex flex-1 flex-col gap-4">
                                            <div>
                                                <span className="mb-3 inline-flex h-7 items-center gap-1.5 rounded-full bg-secondary px-3 text-xs font-medium text-headline">
                                                    <MapPinIcon className="h-3.5 w-3.5" aria-hidden="true" />
                                                    {itinerary.city?.name || 'Bandung'}
                                                </span>
                                                {/* Link memenuhi seluruh kartu; tombol hapus berada di atasnya. */}
                                                <Link
                                                    href={route('itineraries.show', itinerary.id)}
                                                    className="block rounded-control after:absolute after:inset-0 after:rounded-card"
                                                >
                                                    <h2 className="line-clamp-1 text-h4 text-headline group-hover:text-button">
                                                        {itinerary.title}
                                                    </h2>
                                                </Link>
                                                {itinerary.description ? (
                                                    <p className="mt-2 line-clamp-2 text-sm text-paragraph">{itinerary.description}</p>
                                                ) : (
                                                    <p className="mt-2 text-sm text-paragraph">Tidak ada deskripsi</p>
                                                )}
                                            </div>

                                            <ul className="mt-auto grid grid-cols-2 gap-x-4 gap-y-3 border-t border-secondary pt-4 text-sm text-headline">
                                                <li className="flex items-center gap-2">
                                                    <CalendarDaysIcon className="h-4 w-4 shrink-0 text-paragraph" aria-hidden="true" />
                                                    {getDaysDiff(itinerary.start_date, itinerary.end_date)} hari
                                                </li>
                                                <li className="flex items-center gap-2">
                                                    <UsersIcon className="h-4 w-4 shrink-0 text-paragraph" aria-hidden="true" />
                                                    {itinerary.total_pax_count} orang
                                                </li>
                                                <li className="flex items-center gap-2">
                                                    <MapPinIcon className="h-4 w-4 shrink-0 text-paragraph" aria-hidden="true" />
                                                    {itinerary.itinerary_items_count || 0} destinasi
                                                </li>
                                                <li className="flex items-center gap-2 lowercase">
                                                    <TruckIcon className="h-4 w-4 shrink-0 text-paragraph" aria-hidden="true" />
                                                    {itinerary.transportation_preference?.toLowerCase()}
                                                </li>
                                            </ul>
                                        </CardBody>

                                        <CardFooter className="justify-between">
                                            <div className="min-w-0">
                                                <p className="text-xs font-medium text-paragraph">Total budget</p>
                                                <p className="font-display text-lg font-bold tabular-nums text-highlight">
                                                    {formatCurrency(itinerary.total_budget || 0)}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(itinerary)}
                                                disabled={deletingId === itinerary.id}
                                                aria-label={`Hapus rencana ${itinerary.title}`}
                                                title="Hapus rencana"
                                                className="relative z-10 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control text-tertiary transition-colors duration-200 hover:bg-secondary/60 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                <TrashIcon aria-hidden="true" className="h-5 w-5" />
                                            </button>
                                        </CardFooter>
                                    </Card>
                                </li>
                            ))}

                            <li>
                                <Link
                                    href={route('itineraries.create')}
                                    className="group flex h-full min-h-[200px] flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-paragraph/40 bg-main px-6 text-center transition-colors duration-200 hover:border-button"
                                >
                                    <span className="flex h-10 w-10 items-center justify-center rounded-control bg-secondary text-button">
                                        <PlusIcon className="h-5 w-5" aria-hidden="true" />
                                    </span>
                                    <span className="font-semibold text-headline">Buat rencana baru</span>
                                    <span className="text-sm text-paragraph">Mulai dari nol atau gunakan AI generator</span>
                                </Link>
                            </li>
                        </ul>
                    </>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
