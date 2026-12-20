import { useState, useId } from 'react';
import { DndContext, closestCenter, PointerSensor, KeyboardSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, arrayMove, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
    MapPinIcon,
    ClockIcon,
    StarIcon,
    ArrowPathIcon,
    TrashIcon,
    ArrowsUpDownIcon,
    ChevronDownIcon,
    InformationCircleIcon,
} from '@heroicons/react/24/outline';
import Alert from '@/Components/UI/Alert';
import Button from '@/Components/UI/Button';
import DestinationBadges from './DestinationBadges';
import DestinationDetailPanel from './DestinationDetailPanel';
import DestinationReplacementModal from './DestinationReplacementModal';
import TicketSelector from './TicketSelector';
import { selectedTicketIds } from './ticketSelection';

const formatRupiah = (amount) => `Rp ${Number(amount || 0).toLocaleString('id-ID')}`;

/**
 * One stop on the day's timeline. The li is the sortable node, so the dot
 * on the timeline line moves together with the card while dragging.
 */
function SortableStop({ destination, index, totalPax, onViewDetail, onReplace, onRemove, onTicketsChange, onQuantityChange }) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: destination.id,
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <li ref={setNodeRef} style={style} className="relative">
            {/* Dot on the timeline line (line is the ol's left border) */}
            <span
                aria-hidden="true"
                className="absolute top-5 -left-[41px] h-4 w-4 rounded-full border-2 border-button bg-main"
            />

            <article
                className={`rounded-card border bg-main p-4 shadow-sm transition-shadow duration-200 sm:p-5 ${isDragging
                        ? 'border-button shadow-md ring-2 ring-button/40'
                        : 'border-secondary'
                    }`}
            >
                <div className="flex items-start gap-3">
                    <Button
                        variant="ghost"
                        {...attributes}
                        {...listeners}
                        aria-label={`Ubah urutan ${destination.name}`}
                        className="!px-0 w-10 shrink-0 cursor-grab active:cursor-grabbing"
                    >
                        <ArrowsUpDownIcon className="h-5 w-5" aria-hidden="true" />
                    </Button>

                    <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <p className="text-xs font-semibold uppercase tracking-wider text-paragraph">
                                    Urutan {index + 1}
                                </p>
                                <h4 className="truncate font-semibold text-headline">{destination.name}</h4>
                                <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-paragraph">
                                    <span className="inline-flex items-center gap-1">
                                        <MapPinIcon className="h-4 w-4" aria-hidden="true" />
                                        {destination.zone}
                                    </span>
                                    {destination.rating > 0 && (
                                        <span className="inline-flex items-center gap-1">
                                            <StarIcon className="h-4 w-4 fill-current" aria-hidden="true" />
                                            {destination.rating}
                                            <span className="sr-only">bintang</span>
                                        </span>
                                    )}
                                </p>
                            </div>

                            <div className="shrink-0 text-right">
                                <p className="font-semibold tabular-nums text-button">
                                    {formatRupiah(destination.min_ticket_price)}
                                </p>
                                {destination.avg_duration && (
                                    <p className="mt-0.5 inline-flex items-center gap-1 text-sm text-paragraph">
                                        <ClockIcon className="h-4 w-4" aria-hidden="true" />
                                        {destination.avg_duration} menit
                                    </p>
                                )}
                            </div>
                        </div>

                        {destination.badges && destination.badges.length > 0 && (
                            <div className="mt-3">
                                <DestinationBadges badges={destination.badges} size="sm" />
                            </div>
                        )}

                        {destination.distance_from_prev && (
                            <p className="mt-3 text-sm text-paragraph">
                                {destination.distance_from_prev.toFixed(1)} km dari sebelumnya
                            </p>
                        )}

                        <TicketSelector
                            ticketVariants={destination.ticket_variants ?? []}
                            selectedIds={selectedTicketIds(destination)}
                            onChange={(ids) => onTicketsChange(destination, ids)}
                            quantities={destination.ticket_quantities}
                            defaultQuantity={totalPax}
                            onQuantityChange={(ticketId, quantity) => onQuantityChange(destination, ticketId, quantity)}
                            className="mt-4"
                        />

                        <div className="mt-4 flex flex-wrap gap-2 border-t border-secondary pt-3">
                            <Button variant="ghost" onClick={() => onViewDetail(destination)}>
                                <InformationCircleIcon className="h-4 w-4" aria-hidden="true" />
                                Detail
                                <span className="sr-only">{destination.name}</span>
                            </Button>
                            <Button variant="ghost" onClick={() => onReplace(destination)}>
                                <ArrowPathIcon className="h-4 w-4" aria-hidden="true" />
                                Ganti
                                <span className="sr-only">{destination.name}</span>
                            </Button>
                            <Button variant="ghost" className="!text-tertiary" onClick={() => onRemove(destination)}>
                                <TrashIcon className="h-4 w-4" aria-hidden="true" />
                                Hapus
                                <span className="sr-only">{destination.name}</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </article>
        </li>
    );
}

/**
 * One day of the timeline: a header that expands or collapses the day,
 * and the stops of that day along a vertical line.
 */
function DaySection({
    day,
    isExpanded,
    onToggle,
    onRegenerate,
    onViewDetail,
    onReplace,
    onRemove,
    onReorder,
    onTicketsChange,
    onQuantityChange,
    totalPax,
}) {
    const contentId = useId();
    const headingId = useId();
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor)
    );

    const handleDragEnd = (event) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const oldIndex = day.destinations.findIndex(d => d.id === active.id);
            const newIndex = day.destinations.findIndex(d => d.id === over.id);
            const newOrder = arrayMove(day.destinations, oldIndex, newIndex);
            onReorder(day.day, newOrder);
        }
    };

    const totalDuration = day.destinations.reduce((sum, d) => sum + (d.avg_duration || 60), 0);
    const totalTickets = day.destinations.reduce((sum, d) => sum + Number(d.min_ticket_price || 0), 0);

    return (
        <section aria-labelledby={headingId} className="rounded-card border border-secondary bg-main shadow-sm">
            <button
                type="button"
                onClick={onToggle}
                aria-expanded={isExpanded}
                aria-controls={contentId}
                className="flex min-h-10 w-full items-center gap-4 rounded-card p-4 text-left sm:p-5"
            >
                <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-button font-display text-base font-bold text-button-text"
                >
                    {day.day}
                </span>
                <span className="min-w-0 flex-1">
                    <span id={headingId} className="block font-display text-xl font-bold leading-tight text-headline">
                        Hari {day.day}
                    </span>
                    <span className="block text-sm text-paragraph">
                        {day.destinations.length} destinasi · ~{Math.round(totalDuration / 60)} jam · tiket {formatRupiah(totalTickets)}
                    </span>
                </span>
                <ChevronDownIcon
                    className={`h-5 w-5 shrink-0 text-paragraph transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                />
            </button>

            <div
                id={contentId}
                hidden={!isExpanded}
                className="border-t border-secondary px-4 pb-5 pt-4 sm:px-5"
            >
                <div className="mb-4 flex justify-end">
                    <Button variant="ghost" onClick={() => onRegenerate(day.day)}>
                        <ArrowPathIcon className="h-4 w-4" aria-hidden="true" />
                        Generate ulang hari ini
                    </Button>
                </div>

                {day.destinations.length > 0 ? (
                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                        <SortableContext
                            items={day.destinations.map(d => d.id)}
                            strategy={verticalListSortingStrategy}
                        >
                            <ol className="ml-5 space-y-6 border-l-2 border-secondary pl-8">
                                {day.destinations.map((dest, index) => (
                                    <SortableStop
                                        key={dest.id}
                                        destination={dest}
                                        index={index}
                                        onViewDetail={onViewDetail}
                                        onReplace={onReplace}
                                        onRemove={onRemove}
                                        onTicketsChange={onTicketsChange}
                                        onQuantityChange={onQuantityChange}
                                        totalPax={totalPax}
                                    />
                                ))}
                            </ol>
                        </SortableContext>
                    </DndContext>
                ) : (
                    <div className="rounded-control border border-dashed border-secondary p-6 text-center">
                        <MapPinIcon className="mx-auto mb-2 h-10 w-10 text-paragraph" aria-hidden="true" />
                        <p className="font-semibold text-headline">Tidak ada destinasi</p>
                        <p className="text-sm text-paragraph">Destinasi untuk hari ini kosong.</p>
                    </div>
                )}
            </div>
        </section>
    );
}

/**
 * Generated Itinerary Component
 * Day-by-day timeline with drag-drop reorder, per-day regenerate, replace and remove.
 */
export default function GeneratedItinerary({
    days = [],
    onDaysChange,
    fallbackUsed = false,
    fallbackMessage = '',
    completeBudget = {},
    preferences = {},
    cityId,
    categories = [],
    onRegenerate,
    onRegenerateDay,
    isLoading = false,
    totalPax = 1,
}) {
    const [expandedDays, setExpandedDays] = useState(() => days.map(d => d.day));
    const [detailDestination, setDetailDestination] = useState(null);
    const [replaceDestination, setReplaceDestination] = useState(null);

    const toggleDay = (dayNum) => {
        setExpandedDays(prev =>
            prev.includes(dayNum)
                ? prev.filter(d => d !== dayNum)
                : [...prev, dayNum]
        );
    };

    const handleViewDetail = (destination) => {
        setDetailDestination(destination);
    };

    const handleReplace = (destination) => {
        setReplaceDestination(destination);
    };

    const handleRemove = (destination) => {
        const newDays = days.map(day => ({
            ...day,
            destinations: day.destinations.filter(d => d.id !== destination.id)
        }));
        onDaysChange(newDays);
    };

    const handleReorder = (dayNum, newDestinations) => {
        const newDays = days.map(day =>
            day.day === dayNum
                ? { ...day, destinations: newDestinations }
                : day
        );
        onDaysChange(newDays);
    };

    const handleTicketsChange = (dayNum, destination, ticketIds) => {
        const newDays = days.map(day =>
            day.day === dayNum
                ? {
                    ...day,
                    destinations: day.destinations.map(d =>
                        d.id === destination.id ? { ...d, ticket_variant_ids: ticketIds } : d
                    ),
                }
                : day
        );
        onDaysChange(newDays);
    };

    const handleQuantityChange = (dayNum, destination, ticketId, quantity) => {
        const newDays = days.map(day =>
            day.day === dayNum
                ? {
                    ...day,
                    destinations: day.destinations.map(d =>
                        d.id === destination.id
                            ? { ...d, ticket_quantities: { ...d.ticket_quantities, [ticketId]: quantity } }
                            : d
                    ),
                }
                : day
        );
        onDaysChange(newDays);
    };

    const handleReplaceConfirm = (newDestination) => {
        if (!replaceDestination) return;

        const newDays = days.map(day => ({
            ...day,
            destinations: day.destinations.map(d =>
                d.id === replaceDestination.id ? newDestination : d
            )
        }));
        onDaysChange(newDays);
        setReplaceDestination(null);
    };

    if (isLoading) {
        return (
            <div role="status" className="flex flex-col items-center justify-center py-24 text-center">
                <div className="relative mb-6 h-20 w-20">
                    <div className="h-20 w-20 animate-spin rounded-full border-4 border-secondary border-t-button" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <MapPinIcon className="h-8 w-8 animate-pulse text-button" aria-hidden="true" />
                    </div>
                </div>
                <h3 className="mb-2 text-h4 text-headline">Sedang merancang perjalanan...</h3>
                <p className="max-w-sm text-paragraph">
                    AI sedang memilih destinasi terbaik yang sesuai dengan preferensi Anda.
                </p>
            </div>
        );
    }

    if (!days || days.length === 0) {
        return (
            <div className="rounded-card border border-secondary bg-main px-6 py-20 text-center shadow-sm">
                <MapPinIcon className="mx-auto mb-4 h-12 w-12 text-paragraph" aria-hidden="true" />
                <h3 className="mb-2 text-h4 text-headline">Belum ada itinerary</h3>
                <p className="text-paragraph">
                    Mulai dengan menekan tombol generate untuk melihat rekomendasi perjalanan.
                </p>
            </div>
        );
    }

    const totalDestinations = days.reduce((sum, d) => sum + d.destinations.length, 0);

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h2 className="text-h4 text-headline">Hasil rekomendasi AI</h2>
                    <p className="mt-1 text-sm text-paragraph">
                        {totalDestinations} destinasi untuk {days.length} hari perjalanan Anda.
                    </p>
                </div>
                <Button variant="secondary" onClick={onRegenerate} className="shrink-0">
                    <ArrowPathIcon className="h-4 w-4" aria-hidden="true" />
                    Generate ulang semua
                </Button>
            </div>

            {fallbackUsed && fallbackMessage && (
                <Alert variant="info">
                    <p className="font-semibold">Penyesuaian otomatis</p>
                    <p className="mt-1">{fallbackMessage}</p>
                </Alert>
            )}

            <div className="space-y-4">
                {days.map(day => (
                    <DaySection
                        key={day.day}
                        day={day}
                        isExpanded={expandedDays.includes(day.day)}
                        onToggle={() => toggleDay(day.day)}
                        onRegenerate={() => onRegenerateDay(day.day)}
                        onViewDetail={handleViewDetail}
                        onReplace={handleReplace}
                        onRemove={handleRemove}
                        onReorder={handleReorder}
                        onTicketsChange={(destination, ticketIds) => handleTicketsChange(day.day, destination, ticketIds)}
                        onQuantityChange={(destination, ticketId, quantity) => handleQuantityChange(day.day, destination, ticketId, quantity)}
                        totalPax={totalPax}
                    />
                ))}
            </div>

            {detailDestination && (
                <DestinationDetailPanel
                    destination={detailDestination}
                    onClose={() => setDetailDestination(null)}
                    isSoloMode={preferences?.solo_mode}
                />
            )}

            {replaceDestination && (
                <DestinationReplacementModal
                    destination={replaceDestination}
                    cityId={cityId}
                    categories={categories}
                    priority={preferences?.priority || 'balanced'}
                    soloMode={preferences?.solo_mode || false}
                    onConfirm={handleReplaceConfirm}
                    onClose={() => setReplaceDestination(null)}
                />
            )}
        </div>
    );
}
