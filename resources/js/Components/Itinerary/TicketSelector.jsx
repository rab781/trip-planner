/**
 * TicketSelector - checkbox list of a destination's ticket variants.
 *
 * Used on the Create page (inside each stop of the day timeline) and on the
 * Edit page (one block per destination of the active day).
 * Each row is at least 40 px tall so it can be tapped comfortably.
 */
export default function TicketSelector({
    ticketVariants = [],
    selectedIds = [],
    onChange,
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
                {ticketVariants.map((ticket) => (
                    <label
                        key={ticket.id}
                        className="flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-control px-2 text-sm text-headline hover:bg-secondary/40"
                    >
                        <span className="flex min-w-0 items-center gap-3">
                            <input
                                type="checkbox"
                                checked={selectedIds.includes(ticket.id)}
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
                ))}
            </div>
        </fieldset>
    );
}
