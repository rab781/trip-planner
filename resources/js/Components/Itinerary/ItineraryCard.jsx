import { ClockIcon, TicketIcon, ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';
import { useState, useId } from 'react';

/**
 * ItineraryCard Component - Kartu destinasi dalam daftar hari.
 *
 * Nomor urut, kategori, zona, durasi, dan tiket. Seluruh warna memakai token
 * semantik; zona tidak lagi diberi warna sendiri agar daftar tetap tenang.
 * Tombol hapus selalu terlihat (tidak bergantung hover) agar bisa dipakai di layar sentuh.
 *
 * @param {Object} item - Itinerary item with destination data
 * @param {number} index - Sequence number in the itinerary
 * @param {boolean} isDragging - Whether the card is being dragged
 * @param {Object} dragHandleProps - Props for drag handle from @hello-pangea/dnd
 */
export default function ItineraryCard({
    item,
    index,
    isDragging = false,
    dragHandleProps = {},
    onRemove = null,
}) {
    const [isExpanded, setIsExpanded] = useState(false);
    const contentId = useId();
    const destination = item.destination;

    // Category icons
    const categoryIcons = {
        'Wisata Alam': '🏞️',
        'Kuliner': '🍜',
        'Budaya': '🏛️',
        'Belanja': '🛍️',
        'Hiburan': '🎢',
        'Religi': '🕌',
    };

    const categoryIcon = categoryIcons[destination?.category?.name] || '📍';

    // Get ticket variants
    const ticketVariants = destination?.ticket_variants || destination?.ticketVariants || [];
    const mandatoryTicket = ticketVariants.find(t => t.is_mandatory);
    const optionalTickets = ticketVariants.filter(t => !t.is_mandatory);

    return (
        <div
            className={`relative flex gap-3 rounded-card border bg-main p-4 shadow-sm transition-all duration-200 ${isDragging
                    ? 'border-button ring-2 ring-button/40'
                    : 'border-secondary'
                }`}
        >
            {/* Drag Handle & Number */}
            <div
                {...dragHandleProps}
                className="flex shrink-0 cursor-grab flex-col items-center gap-2 pt-0.5 active:cursor-grabbing"
            >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-sm font-bold text-headline">
                    {index + 1}
                </div>
            </div>

            {/* Destination Info */}
            <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2">
                    <span className="text-lg" aria-hidden="true">{categoryIcon}</span>
                    <h3 className="truncate text-base font-semibold text-headline">
                        {destination?.name || 'Unknown Destination'}
                    </h3>
                </div>

                <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-secondary px-2.5 py-1 font-medium text-headline">
                        {destination?.zone?.name || 'Unknown Zone'}
                    </span>

                    {destination?.avg_duration_minutes && (
                        <span className="flex items-center gap-1.5 rounded-full border border-secondary px-2.5 py-1 text-paragraph">
                            <ClockIcon className="h-3.5 w-3.5" aria-hidden="true" />
                            {destination.avg_duration_minutes} menit
                        </span>
                    )}
                </div>

                {/* Ticket Info Section */}
                {(mandatoryTicket || optionalTickets.length > 0) && (
                    <div className="rounded-control border border-secondary bg-background p-3">
                        {mandatoryTicket && (
                            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                                <div className="flex items-center gap-2">
                                    <TicketIcon className="h-4 w-4 shrink-0 text-button" aria-hidden="true" />
                                    <div>
                                        <p className="text-xs font-medium text-paragraph">Tiket masuk</p>
                                        <p className="whitespace-nowrap text-sm font-semibold tabular-nums text-headline">
                                            Rp {Number(mandatoryTicket.price || 0).toLocaleString('id-ID')}
                                        </p>
                                    </div>
                                </div>

                                {/* Expand Button */}
                                {optionalTickets.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => setIsExpanded(!isExpanded)}
                                        aria-expanded={isExpanded}
                                        aria-controls={contentId}
                                        aria-label={isExpanded ? 'Tutup opsi tiket tambahan' : `Lihat ${optionalTickets.length} opsi tiket tambahan`}
                                        className="flex h-10 items-center gap-1 rounded-control px-3 text-xs font-semibold text-button transition-colors hover:bg-secondary/60 hover:text-headline"
                                    >
                                        {isExpanded ? 'Tutup' : `+${optionalTickets.length} opsi`}
                                        {isExpanded ? <ChevronUpIcon className="h-3 w-3" aria-hidden="true" /> : <ChevronDownIcon className="h-3 w-3" aria-hidden="true" />}
                                    </button>
                                )}
                            </div>
                        )}

                        {/* Optional Tickets - Expanded */}
                        {isExpanded && optionalTickets.length > 0 && (
                            <div id={contentId} className="mt-3 space-y-1 border-t border-secondary pt-3">
                                <p className="pb-1 text-xs font-semibold uppercase tracking-wider text-paragraph">Tiket tambahan</p>
                                {optionalTickets.map(ticket => (
                                    <div
                                        key={ticket.id}
                                        className="flex min-h-[40px] items-center justify-between gap-3 rounded-control px-2"
                                    >
                                        <span className="text-xs text-headline">{ticket.name}</span>
                                        <span className="text-xs font-semibold tabular-nums text-headline">
                                            Rp {Number(ticket.price || 0).toLocaleString('id-ID')}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Remove Button */}
            {onRemove && (
                <button
                    type="button"
                    onClick={() => onRemove(item)}
                    aria-label={`Hapus ${destination?.name || 'destinasi'} dari itinerary`}
                    title="Hapus dari itinerary"
                    className="-mr-2 -mt-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-control text-paragraph transition-colors hover:bg-secondary/60 hover:text-tertiary"
                >
                    <svg className="h-5 w-5" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                </button>
            )}
        </div>
    );
}
