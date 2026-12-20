import { Head, Link, useForm } from '@inertiajs/react';
import { useState, useCallback } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import MapWithSidebar from '@/Components/Map/MapWithSidebar';
import DraggableList from '@/Components/Itinerary/DraggableList';
import DayTabs from '@/Components/Itinerary/DayTabs';
import BudgetSummary from '@/Components/Itinerary/BudgetSummary';
import TicketSelector from '@/Components/Itinerary/TicketSelector';
import LodgingPanel from '@/Components/Itinerary/LodgingPanel';
import { mandatoryTicketIds, ticketQuantities } from '@/Components/Itinerary/ticketSelection';
import Alert from '@/Components/UI/Alert';
import Button from '@/Components/UI/Button';
import Card, { CardBody, CardFooter, CardHeader } from '@/Components/UI/Card';
import Input from '@/Components/UI/Input';
import Select from '@/Components/UI/Select';
import {
    ArrowLeftIcon,
    CheckIcon,
    PlusIcon,
} from '@heroicons/react/24/outline';

/**
 * Give every item the ticket variant ids it already has, so saving keeps them.
 * Only quantities that differ from the traveller count are kept, so the others
 * keep following it when it changes.
 */
function withTicketSelections(itemsByDayProp, totalPax) {
    return Object.fromEntries(
        Object.entries(itemsByDayProp).map(([day, dayItems]) => [
            day,
            dayItems.map(item => ({
                ...item,
                ticket_variant_ids: (item.itinerary_item_details ?? []).map(detail => detail.ticket_variant_id),
                ticket_quantities: Object.fromEntries(
                    (item.itinerary_item_details ?? [])
                        .filter(detail => detail.quantity !== totalPax)
                        .map(detail => [detail.ticket_variant_id, detail.quantity])
                ),
            })),
        ])
    );
}

/**
 * Itinerary Edit Page - Edit existing itinerary
 *
 * Same layout as the Show page, plus the basic form, lodgings and the destination picker.
 */
export default function Edit({
    itinerary,
    itemsByDay = {},
    budget = {},
    cities = [],
    zones = [],
    categories = [],
    destinations = [],
}) {
    const [activeDay, setActiveDay] = useState(1);
    const [items, setItems] = useState(() => withTicketSelections(itemsByDay, itinerary.total_pax_count));
    const [currentBudget, setCurrentBudget] = useState(budget);
    const [isSaving, setIsSaving] = useState(false);
    const [showDestinationPicker, setShowDestinationPicker] = useState(false);
    const [saveError, setSaveError] = useState(null);
    const [basicInfoNotice, setBasicInfoNotice] = useState(null);
    const [isSavingBasicInfo, setIsSavingBasicInfo] = useState(false);

    const { data, setData } = useForm({
        city_id: itinerary.city_id,
        title: itinerary.title,
        description: itinerary.description || '',
        // Date inputs only accept YYYY-MM-DD; the server sends "YYYY-MM-DD 00:00:00"
        start_date: String(itinerary.start_date ?? '').slice(0, 10),
        end_date: String(itinerary.end_date ?? '').slice(0, 10),
        total_pax_count: itinerary.total_pax_count,
        transportation_preference: itinerary.transportation_preference,
    });

    // Get all unique days
    const days = Object.keys(items).map(Number).sort((a, b) => a - b);
    if (days.length === 0) days.push(1);

    // Get current day items
    const currentDayItems = items[activeDay] || [];

    // Get all selected destination IDs
    const allSelectedIds = Object.values(items)
        .flat()
        .map(item => item.destination.id);

    // Item counts per day
    const itemCounts = Object.fromEntries(
        Object.entries(items).map(([day, dayItems]) => [day, dayItems.length])
    );

    // Handle reorder
    const handleReorder = useCallback(async (reorderedItems) => {
        setItems(prev => ({
            ...prev,
            [activeDay]: reorderedItems,
        }));

        setIsSaving(true);

        try {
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

            if (response.ok && result.data?.budget) {
                setCurrentBudget(result.data.budget);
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

        setItems(prev => ({
            ...prev,
            [activeDay]: prev[activeDay].filter(item => item.id !== itemToRemove.id),
        }));
    }, [activeDay]);

    // Handle ticket selection change for one item (applied on save)
    const handleTicketsChange = useCallback((itemId, ticketIds) => {
        setItems(prev => {
            const next = {};
            for (const day in prev) {
                next[day] = prev[day].map(item =>
                    item.id === itemId ? { ...item, ticket_variant_ids: ticketIds } : item
                );
            }
            return next;
        });
    }, []);

    // Handle ticket quantity change (applied on save)
    const handleQuantityChange = useCallback((itemId, ticketId, quantity) => {
        setItems(prev => {
            const next = {};
            for (const day in prev) {
                next[day] = prev[day].map(item =>
                    item.id === itemId
                        ? { ...item, ticket_quantities: { ...item.ticket_quantities, [ticketId]: quantity } }
                        : item
                );
            }
            return next;
        });
    }, []);

    // Handle add destination
    const handleAddDestination = useCallback((destination) => {
        if (allSelectedIds.includes(destination.id)) {
            // Remove from current day
            setItems(prev => {
                const newItems = { ...prev };
                for (const day in newItems) {
                    newItems[day] = newItems[day].filter(
                        item => item.destination.id !== destination.id
                    );
                }
                return newItems;
            });
        } else {
            // Add to current day
            const newItem = {
                id: `temp-${Date.now()}`, // Temporary ID
                destination: destination,
                destination_id: destination.id,
                day_number: activeDay,
                sequence_order: currentDayItems.length + 1,
                dist_from_prev_km: 0,
                est_transport_cost: 0,
                ticket_variant_ids: mandatoryTicketIds(destination.ticket_variants ?? []),
            };

            setItems(prev => ({
                ...prev,
                [activeDay]: [...(prev[activeDay] || []), newItem],
            }));
        }
    }, [activeDay, allSelectedIds, currentDayItems.length]);

    // Save basic info (title, dates, pax, transport) via PUT /api/itineraries/{id}
    const handleSaveBasicInfo = async () => {
        setBasicInfoNotice(null);
        setSaveError(null);
        setIsSavingBasicInfo(true);

        try {
            const response = await fetch(`/api/itineraries/${itinerary.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
                },
                credentials: 'same-origin',
                body: JSON.stringify({
                    title: data.title,
                    description: data.description,
                    start_date: data.start_date,
                    end_date: data.end_date,
                    total_pax_count: data.total_pax_count,
                    transportation_preference: data.transportation_preference,
                }),
            });

            const result = await response.json().catch(() => ({}));

            if (response.ok) {
                setBasicInfoNotice('Info dasar tersimpan!');
            } else {
                const firstFieldError = result.errors ? Object.values(result.errors)[0]?.[0] : null;
                setSaveError(firstFieldError || result.message || 'Gagal menyimpan info dasar');
            }
        } catch (error) {
            console.error('Error saving basic info:', error);
            setSaveError('Terjadi kesalahan saat menyimpan info dasar');
        } finally {
            setIsSavingBasicInfo(false);
        }
    };

    // Save items and navigate to show page
    const handleSaveAndFinish = async () => {
        setIsSaving(true);
        setSaveError(null);

        try {
            // Flatten items into array with day_number and sequence_order
            const itemsToSync = [];
            Object.entries(items).forEach(([dayNumber, dayItems]) => {
                dayItems.forEach((item, index) => {
                    itemsToSync.push({
                        destination_id: item.destination?.id || item.destination_id,
                        day_number: parseInt(dayNumber),
                        sequence_order: index + 1,
                        ticket_variant_ids: item.ticket_variant_ids ?? [],
                        ticket_quantities: ticketQuantities(item.ticket_variant_ids, item.ticket_quantities, data.total_pax_count),
                    });
                });
            });

            // Sync items to backend
            const response = await fetch(`/api/itineraries/${itinerary.id}/sync-items`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
                },
                credentials: 'same-origin',
                body: JSON.stringify({ items: itemsToSync }),
            });

            const result = await response.json();

            if (response.ok) {
                // Redirect to show page
                window.location.href = `/itineraries/${itinerary.id}`;
            } else {
                setSaveError(result.message || 'Gagal menyimpan perubahan');
                setIsSaving(false);
            }
        } catch (error) {
            console.error('Error saving items:', error);
            setSaveError('Terjadi kesalahan saat menyimpan');
            setIsSaving(false);
        }
    };

    // Add new day
    const handleAddDay = () => {
        const newDay = Math.max(...days, 0) + 1;
        setItems(prev => ({
            ...prev,
            [newDay]: [],
        }));
        setActiveDay(newDay);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <Link
                            href={route('itineraries.show', itinerary.id)}
                            aria-label="Kembali ke detail perjalanan"
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control text-button transition-colors hover:bg-secondary/60"
                        >
                            <ArrowLeftIcon className="h-5 w-5" aria-hidden="true" />
                        </Link>
                        <div className="min-w-0">
                            <h1 className="truncate text-h4 text-headline">Edit: {itinerary.title}</h1>
                            <p className="text-sm text-paragraph">Sesuaikan rencana perjalanan Anda</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {isSaving && (
                            <span role="status" className="text-sm font-medium text-paragraph">
                                Menyimpan...
                            </span>
                        )}
                        <Button onClick={handleSaveAndFinish} disabled={isSaving}>
                            <CheckIcon className="h-5 w-5" aria-hidden="true" />
                            {isSaving ? 'Menyimpan...' : 'Selesai edit'}
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title={`Edit: ${itinerary.title}`} />

            <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
                {saveError && <Alert>{saveError}</Alert>}
                {basicInfoNotice && <Alert variant="success">{basicInfoNotice}</Alert>}

                {/* Basic info */}
                <Card>
                    <CardHeader>
                        <h2 className="text-h4 text-headline">Informasi dasar</h2>
                    </CardHeader>
                    <CardBody>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="sm:col-span-2">
                                <Input
                                    id="edit-title"
                                    label="Judul perjalanan"
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    placeholder="Contoh: Liburan seru di Bandung"
                                />
                            </div>
                            <Input
                                id="edit-start"
                                type="date"
                                label="Mulai"
                                value={data.start_date}
                                onChange={(e) => setData('start_date', e.target.value)}
                            />
                            <Input
                                id="edit-end"
                                type="date"
                                label="Selesai"
                                value={data.end_date}
                                onChange={(e) => setData('end_date', e.target.value)}
                            />
                            <Input
                                id="edit-pax"
                                type="number"
                                min={1}
                                label="Jumlah orang"
                                value={data.total_pax_count}
                                onChange={(e) => setData('total_pax_count', parseInt(e.target.value))}
                            />
                            <Select
                                id="edit-transport"
                                label="Transportasi"
                                value={data.transportation_preference}
                                onChange={(e) => setData('transportation_preference', e.target.value)}
                            >
                                <option value="MOTOR">Sepeda motor</option>
                                <option value="CAR">Mobil pribadi</option>
                            </Select>
                        </div>
                    </CardBody>
                    <CardFooter className="justify-end">
                        <Button variant="secondary" onClick={handleSaveBasicInfo} disabled={isSavingBasicInfo}>
                            {isSavingBasicInfo ? 'Menyimpan...' : 'Simpan perubahan'}
                        </Button>
                    </CardFooter>
                </Card>

                {/* Lodgings */}
                <LodgingPanel
                    itineraryId={itinerary.id}
                    lodgings={itinerary.itinerary_lodgings ?? []}
                    onBudgetChange={setCurrentBudget}
                />

                {/* Day Tabs */}
                <DayTabs
                    days={days}
                    activeDay={activeDay}
                    onDayChange={(day) => {
                        if (day > Math.max(...days)) {
                            handleAddDay();
                        } else {
                            setActiveDay(day);
                        }
                    }}
                    itemCounts={itemCounts}
                />

                {/* Destinations and budget, side by side from lg */}
                <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
                    <div className="min-w-0 lg:col-span-2">
                        <Card>
                            <CardHeader className="flex flex-wrap items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <h2 className="text-h4 text-headline">Daftar destinasi</h2>
                                    <p className="text-sm text-paragraph">
                                        Kelola destinasi untuk <span className="font-semibold text-button">Hari {activeDay}</span>
                                    </p>
                                </div>
                                <Button
                                    variant="secondary"
                                    onClick={() => setShowDestinationPicker(!showDestinationPicker)}
                                    aria-expanded={showDestinationPicker}
                                >
                                    {showDestinationPicker ? 'Tutup peta' : 'Buka peta picker'}
                                </Button>
                            </CardHeader>

                            {showDestinationPicker && (
                                <div className="relative min-h-[600px]">
                                    <MapWithSidebar
                                        destinations={destinations}
                                        selectedIds={allSelectedIds}
                                        onToggleDestination={handleAddDestination}
                                        zones={zones}
                                        categories={categories}
                                    />
                                </div>
                            )}

                            {!showDestinationPicker && (
                                <CardBody className="space-y-6">
                                    <DraggableList
                                        items={currentDayItems}
                                        onReorder={handleReorder}
                                        onRemove={handleRemoveItem}
                                        showTransport={true}
                                    />

                                    {/* Ticket variants per destination of the active day */}
                                    {currentDayItems.some(item => (item.destination?.ticket_variants ?? []).length > 0) && (
                                        <div className="space-y-4">
                                            <h3 className="text-sm font-semibold text-headline">Tiket</h3>
                                            {currentDayItems.map(item => (
                                                <div key={item.id} className="rounded-control border border-secondary p-4">
                                                    <p className="mb-2 font-semibold text-headline">
                                                        {item.destination?.name}
                                                    </p>
                                                    <TicketSelector
                                                        ticketVariants={item.destination?.ticket_variants ?? []}
                                                        selectedIds={item.ticket_variant_ids ?? []}
                                                        onChange={(ids) => handleTicketsChange(item.id, ids)}
                                                        quantities={item.ticket_quantities}
                                                        defaultQuantity={data.total_pax_count}
                                                        onQuantityChange={(ticketId, quantity) => handleQuantityChange(item.id, ticketId, quantity)}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <Button
                                        variant="secondary"
                                        size="lg"
                                        onClick={() => setShowDestinationPicker(true)}
                                        className="w-full"
                                    >
                                        <PlusIcon className="h-5 w-5" aria-hidden="true" />
                                        Tambah destinasi baru
                                    </Button>
                                </CardBody>
                            )}
                        </Card>
                    </div>

                    <div className="lg:sticky lg:top-4">
                        <BudgetSummary
                            budget={currentBudget}
                            paxCount={data.total_pax_count}
                            isSticky={true}
                        />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
