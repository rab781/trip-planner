import { Head, Link } from '@inertiajs/react';
import { useState, useCallback, useRef } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import MapDisplay from '@/Components/Map/MapDisplay';
import DraggableList from '@/Components/Itinerary/DraggableList';
import DayTabs from '@/Components/Itinerary/DayTabs';
import BudgetSummary from '@/Components/Itinerary/BudgetSummary';
import Alert from '@/Components/UI/Alert';
import Button from '@/Components/UI/Button';
import Card, { CardBody, CardFooter, CardHeader } from '@/Components/UI/Card';
import Chip from '@/Components/UI/Chip';
import {
    ArrowLeftIcon,
    BuildingOffice2Icon,
    CalendarDaysIcon,
    ListBulletIcon,
    MapIcon,
    MapPinIcon,
    PencilIcon,
    ShareIcon,
    UsersIcon,
    TruckIcon,
} from '@heroicons/react/24/outline';

// Tautan yang tampil seperti tombol (sama dengan halaman lain).
const linkButton =
    'inline-flex h-10 items-center justify-center gap-2 rounded-control bg-button px-4 text-sm font-semibold text-button-text transition-colors duration-200 hover:bg-button/90 active:bg-button/80';
const linkGhost =
    'inline-flex h-10 items-center gap-1.5 rounded-control px-3 text-sm font-semibold text-button transition-colors hover:bg-secondary/60 hover:text-headline';

const formatCurrency = (amount) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);

const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
};

/**
 * Itinerary Show: header perjalanan, peta dan daftar hari berdampingan di layar lebar,
 * lalu panel budget dan penginapan. Logika drag, hapus, dan API tidak berubah.
 */
export default function Show({ itinerary, itemsByDay = {}, budget = {} }) {
    const [activeDay, setActiveDay] = useState(1);
    const [items, setItems] = useState(itemsByDay);
    const [currentBudget, setCurrentBudget] = useState(budget);
    const [isSaving, setIsSaving] = useState(false);
    const [mobileView, setMobileView] = useState('list'); // 'map' | 'list'
    const [actionError, setActionError] = useState(null);
    const [shareNotice, setShareNotice] = useState(null);
    // Items with a delete request in flight; a second click must not send another DELETE
    const removingIds = useRef(new Set());

    // Get all unique days
    const days = Object.keys(items).map(Number).sort((a, b) => a - b);
    if (days.length === 0) days.push(1);

    // Get current day items
    const currentDayItems = items[activeDay] || [];

    // Get all items for map display
    const allItems = Object.values(items).flat();
    const allDestinations = allItems.map(item => ({
        ...item.destination,
        id: item.destination.id,
    }));
    const selectedIds = currentDayItems.map(item => item.destination.id);

    // Item counts per day
    const itemCounts = Object.fromEntries(
        Object.entries(items).map(([day, dayItems]) => [day, dayItems.length])
    );

    const lodgings = itinerary.itinerary_lodgings || [];

    const getDaysDiff = (start, end) => {
        if (!start || !end) return null;
        return Math.ceil((new Date(end) - new Date(start)) / (1000 * 60 * 60 * 24)) + 1;
    };
    const dayCount = getDaysDiff(itinerary.start_date, itinerary.end_date);

    // Itineraries are private, so the copied text carries the plan itself;
    // the link only opens for the owner.
    const handleShare = async () => {
        const dayLines = Object.keys(items)
            .map(Number)
            .sort((a, b) => a - b)
            .filter(day => items[day].length > 0)
            .map(day => `Hari ${day}: ${items[day].map(item => item.destination.name).join(', ')}`);

        const text = [
            itinerary.title,
            `${formatDate(itinerary.start_date)} – ${formatDate(itinerary.end_date)} • ${itinerary.total_pax_count} orang`,
            '',
            ...dayLines,
            '',
            `Buka di akun saya: ${window.location.href}`,
        ].join('\n');

        try {
            await navigator.clipboard.writeText(text);
            setShareNotice({ variant: 'success', text: 'Ringkasan rencana disalin. Tempel di chat untuk membagikannya.' });
        } catch {
            setShareNotice({ variant: 'error', text: 'Tidak bisa menyalin. Browser menolak akses clipboard.' });
        }
    };

    // Handle reorder
    const handleReorder = useCallback(async (reorderedItems) => {
        // Optimistic update
        setItems(prev => ({
            ...prev,
            [activeDay]: reorderedItems,
        }));

        setIsSaving(true);

        try {
            // Prepare data for API
            const reorderData = reorderedItems.map((item, index) => ({
                id: item.id,
                day_number: activeDay,
            }));

            const response = await fetch(`/api/itineraries/${itinerary.id}/reorder`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
                },
                credentials: 'same-origin',
                body: JSON.stringify({ items: reorderData }),
            });

            const result = await response.json();

            if (response.ok) {
                // Update budget from response
                if (result.data?.budget) {
                    setCurrentBudget(result.data.budget);
                }

                // Update items with recalculated distances
                if (result.data?.items) {
                    const updatedItems = result.data.items;
                    setItems(prev => ({
                        ...prev,
                        [activeDay]: reorderedItems.map(item => {
                            const updated = updatedItems.find(u => u.id === item.id);
                            return updated ? { ...item, ...updated } : item;
                        }),
                    }));
                }
            }
        } catch (error) {
            console.error('Error reordering:', error);
        } finally {
            setIsSaving(false);
        }
    }, [activeDay, itinerary.id]);

    // Handle remove item
    const handleRemoveItem = useCallback(async (itemToRemove) => {
        if (!confirm('Hapus destinasi ini dari itinerary?')) return;
        if (removingIds.current.has(itemToRemove.id)) return;

        removingIds.current.add(itemToRemove.id);
        const previousDayItems = items[activeDay] || [];
        setActionError(null);

        // Optimistic update
        setItems(prev => ({
            ...prev,
            [activeDay]: previousDayItems.filter(item => item.id !== itemToRemove.id),
        }));

        try {
            const response = await fetch(`/api/itinerary-items/${itemToRemove.id}`, {
                method: 'DELETE',
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
                },
                credentials: 'same-origin',
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(result.message || `HTTP ${response.status}`);
            }

            // Renumbered sequence and recalculated distances for the rest of the day
            if (result.data?.budget) {
                setCurrentBudget(result.data.budget);
            }
            if (result.data?.items) {
                const updatedItems = result.data.items;
                setItems(prev => ({
                    ...prev,
                    [activeDay]: (prev[activeDay] || []).map(item => {
                        const updated = updatedItems.find(u => u.id === item.id);
                        return updated ? { ...item, ...updated } : item;
                    }),
                }));
            }
        } catch (error) {
            console.error('Error removing item:', error);
            // Roll back the optimistic removal so the list matches the server
            setItems(prev => ({
                ...prev,
                [activeDay]: previousDayItems,
            }));
            setActionError('Destinasi gagal dihapus. Perubahan dibatalkan, coba lagi.');
        } finally {
            removingIds.current.delete(itemToRemove.id);
        }
    }, [activeDay, items]);

    const header = (
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="min-w-0">
                <Link href={route('itineraries.index')} className={linkGhost}>
                    <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
                    Kembali
                </Link>
                <p className="mt-2 text-sm font-medium text-paragraph">Detail perjalanan</p>
                <h1 className="mt-0.5 text-h3 text-headline">{itinerary.title}</h1>
                <ul className="mt-3 flex flex-wrap gap-2 text-sm text-headline">
                    <MetaItem icon={MapPinIcon} text={itinerary.city?.name || 'Bandung'} />
                    {itinerary.start_date && (
                        <MetaItem
                            icon={CalendarDaysIcon}
                            text={`${formatDate(itinerary.start_date)}${itinerary.end_date ? ` – ${formatDate(itinerary.end_date)}` : ''}`}
                        />
                    )}
                    {dayCount && <MetaItem icon={CalendarDaysIcon} text={`${dayCount} hari`} />}
                    <MetaItem icon={UsersIcon} text={`${itinerary.total_pax_count} orang`} />
                    <MetaItem
                        icon={TruckIcon}
                        text={itinerary.transportation_preference === 'MOTOR' ? 'Motor' : 'Mobil'}
                    />
                </ul>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
                <Link href={route('itineraries.edit', itinerary.id)} className={linkButton}>
                    <PencilIcon className="h-4 w-4" aria-hidden="true" />
                    Edit rencana
                </Link>
                <Button variant="secondary" onClick={handleShare}>
                    <ShareIcon className="h-4 w-4" aria-hidden="true" />
                    Share
                </Button>
            </div>
        </div>
    );

    return (
        <AuthenticatedLayout header={header}>
            <Head title={itinerary.title} />

            <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {shareNotice && <Alert variant={shareNotice.variant}>{shareNotice.text}</Alert>}

                {/* Hari dan tampilan (peta/daftar) pada layar kecil */}
                <DayTabs
                    days={days}
                    activeDay={activeDay}
                    onDayChange={setActiveDay}
                    itemCounts={itemCounts}
                />

                <div className="grid grid-cols-2 gap-2 lg:hidden" role="group" aria-label="Tampilan">
                    <Chip selected={mobileView === 'list'} onClick={() => setMobileView('list')} className="justify-center">
                        <ListBulletIcon className="h-5 w-5" aria-hidden="true" />
                        Itinerary
                    </Chip>
                    <Chip selected={mobileView === 'map'} onClick={() => setMobileView('map')} className="justify-center">
                        <MapIcon className="h-5 w-5" aria-hidden="true" />
                        Peta
                    </Chip>
                </div>

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
                    {/* Peta */}
                    <div className={`min-w-0 ${mobileView === 'map' ? 'block' : 'hidden'} lg:sticky lg:top-6 lg:block`}>
                        <Card className="overflow-hidden">
                            <CardHeader className="flex items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-h4 text-headline">Rute hari {activeDay}</h2>
                                    <p className="text-sm text-paragraph">{currentDayItems.length} destinasi</p>
                                </div>
                                {isSaving && <span className="text-sm text-paragraph" role="status">Menyimpan…</span>}
                            </CardHeader>
                            <div className="relative h-[min(560px,70vh)] min-h-[360px]">
                                <MapDisplay
                                    destinations={allDestinations}
                                    selectedIds={selectedIds}
                                    showRoute={true}
                                    useRoadRouting={true}
                                    routeColor="#0f766e"
                                    className="h-full w-full"
                                />
                            </div>
                        </Card>
                    </div>

                    {/* Daftar hari, budget, dan penginapan */}
                    <div className={`min-w-0 ${mobileView === 'list' ? 'block' : 'hidden'} space-y-6 lg:block`}>
                        <Card>
                            <CardHeader>
                                <h2 className="text-h4 text-headline">Urutan perjalanan</h2>
                            </CardHeader>
                            <CardBody>
                                {actionError && <Alert className="mb-4">{actionError}</Alert>}

                                <div className="max-h-[560px] overflow-y-auto pr-1">
                                    <DraggableList
                                        items={currentDayItems}
                                        onReorder={handleReorder}
                                        onRemove={handleRemoveItem}
                                        showTransport={true}
                                        className="py-1"
                                    />
                                </div>
                            </CardBody>
                        </Card>

                        <BudgetSummary
                            budget={currentBudget}
                            paxCount={itinerary.total_pax_count}
                            isSticky={false}
                        />

                        <Card>
                            <CardHeader className="flex items-center justify-between gap-4">
                                <h2 className="text-h4 text-headline">Penginapan</h2>
                                <span className="text-sm text-paragraph">{lodgings.length} lokasi</span>
                            </CardHeader>
                            <CardBody>
                                {lodgings.length === 0 ? (
                                    <p className="text-sm text-paragraph">Belum ada penginapan.</p>
                                ) : (
                                    <ul className="divide-y divide-secondary">
                                        {lodgings.map((lodging) => (
                                            <li key={lodging.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                                                <div className="min-w-0">
                                                    <p className="flex items-center gap-2 truncate font-semibold text-headline">
                                                        <BuildingOffice2Icon className="h-4 w-4 shrink-0 text-paragraph" aria-hidden="true" />
                                                        {lodging.name}
                                                    </p>
                                                    <p className="text-sm text-paragraph">
                                                        {formatDate(lodging.check_in_date)} – {formatDate(lodging.check_out_date)}
                                                    </p>
                                                    <p className="text-sm text-paragraph">
                                                        {formatCurrency(lodging.cost_per_night || 0)} per malam
                                                    </p>
                                                </div>
                                                <p className="shrink-0 text-right font-semibold tabular-nums text-headline">
                                                    {formatCurrency(lodging.total_cost || 0)}
                                                </p>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </CardBody>
                            <CardFooter>
                                <Link href={route('itineraries.edit', itinerary.id)} className={linkGhost}>
                                    Kelola penginapan di halaman edit
                                </Link>
                            </CardFooter>
                        </Card>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

function MetaItem({ icon: Icon, text }) {
    return (
        <li className="inline-flex h-8 items-center gap-1.5 rounded-full border border-secondary bg-main px-3">
            <Icon className="h-4 w-4 text-paragraph" aria-hidden="true" />
            <span>{text}</span>
        </li>
    );
}
