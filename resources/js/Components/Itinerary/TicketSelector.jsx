/**
 * TicketSelector - checkbox list of a destination's ticket variants.
 *
 * Used on the Create page (inside each generated destination card) and on the
 * Edit page (one block per destination of the active day).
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
        <fieldset className={className}>
            <legend className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                Tiket
            </legend>
            <div className="space-y-1">
                {ticketVariants.map((ticket) => (
                    <label
                        key={ticket.id}
                        className="flex items-center justify-between gap-3 text-xs text-gray-700 dark:text-gray-300 cursor-pointer"
                    >
                        <span className="flex items-center gap-2 min-w-0">
                            <input
                                type="checkbox"
                                checked={selectedIds.includes(ticket.id)}
                                onChange={() => toggle(ticket.id)}
                                className="rounded border-gray-300 dark:border-gray-600 text-teal-600 focus:ring-teal-500"
                            />
                            <span className="truncate">{ticket.name}</span>
                            {ticket.is_mandatory && (
                                <span className="px-1.5 py-0.5 rounded-md bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-[10px] font-bold">
                                    Wajib
                                </span>
                            )}
                        </span>
                        <span className="font-semibold text-teal-600 dark:text-teal-400 flex-shrink-0">
                            Rp {Number(ticket.price || 0).toLocaleString('id-ID')}
                        </span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
}
