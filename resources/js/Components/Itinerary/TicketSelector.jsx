import { MAX_TICKET_QUANTITY } from './ticketSelection';

/**
 * TicketSelector - checkbox list of a destination's ticket variants.
 *
 * Used on the Create page (inside each stop of the day timeline) and on the
 * Edit page (one block per destination of the active day).
 * Every checked ticket has its own quantity, which defaults to the number of
 * travellers. Each row is at least 40 px tall so it can be tapped comfortably.
 */
export default function TicketSelector({
    ticketVariants = [],
    selectedIds = [],
    onChange,
    quantities = {},
    defaultQuantity = 1,
    onQuantityChange,
    className = '',
}) {
    if (ticketVariants.length === 0) {
        return null;
    }

    const toggle = (ticketId) => {
        const next = selectedIds.includes(ticketId)
            ? selectedIds.filter((id) => id !== ticketId)
            : [...selectedIds, ticketId];
        onChange(next);
    };

    return (
        <fieldset className={`min-w-0 w-full ${className}`}>
            <legend className="mb-1 text-xs font-semibold uppercase tracking-wider text-paragraph">
                Tiket
            </legend>
            <div className="space-y-1">
                {ticketVariants.map((ticket) => {
                    const isSelected = selectedIds.includes(ticket.id);

                    return (
                        <div key={ticket.id}>
                            <label className="flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-control px-2 text-sm text-headline hover:bg-secondary/40">
                                <span className="flex min-w-0 items-center gap-3">
                                    <input
                                        type="checkbox"
                                        checked={isSelected}
                                        onChange={() => toggle(ticket.id)}
                                        className="h-5 w-5 shrink-0 rounded accent-button"
                                    />
                                    <span className="truncate">{ticket.name}</span>
                                    {ticket.is_mandatory && (
                                        <span className="shrink-0 rounded-md bg-highlight/10 px-1.5 py-0.5 text-xs font-semibold text-highlight">
                                            Wajib
                                        </span>
                                    )}
                                </span>
                                <span className="shrink-0 font-semibold tabular-nums text-button">
                                    Rp {Number(ticket.price || 0).toLocaleString('id-ID')}
                                </span>
                            </label>

                            {isSelected && (
                                <label className="flex items-center gap-2 pb-1 pl-10 pr-2 text-sm text-paragraph">
                                    Jumlah
                                    <input
                                        type="number"
                                        inputMode="numeric"
                                        min="1"
                                        max={MAX_TICKET_QUANTITY}
                                        value={quantities[ticket.id] ?? defaultQuantity}
                                        onChange={(e) => onQuantityChange(ticket.id, e.target.value)}
                                        aria-label={`Jumlah tiket ${ticket.name}`}
                                        className="h-10 w-20 rounded-control border-paragraph/40 bg-main text-sm tabular-nums text-headline"
                                    />
                                </label>
                            )}
                        </div>
                    );
                })}
            </div>
        </fieldset>
    );
}
