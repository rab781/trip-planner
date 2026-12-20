/**
 * Ticket selection helpers shared by the Create and Edit itinerary pages.
 *
 * A destination's selected ticket variants are stored as `ticket_variant_ids`.
 * When nothing was chosen yet, the mandatory variants are the default.
 */

export function mandatoryTicketIds(ticketVariants = []) {
    return ticketVariants.filter((ticket) => ticket.is_mandatory).map((ticket) => ticket.id);
}

export function selectedTicketIds(destination) {
    return destination.ticket_variant_ids ?? mandatoryTicketIds(destination.ticket_variants ?? []);
}

export const MAX_TICKET_QUANTITY = 999;

/**
 * Quantity to send for every selected variant. A variant the user did not
 * change (or left empty) is counted once per traveller.
 */
export function ticketQuantities(selectedIds = [], quantities = {}, totalPax = 1) {
    const fallback = Math.min(Math.max(Number(totalPax) || 1, 1), MAX_TICKET_QUANTITY);

    return Object.fromEntries(
        selectedIds.map((id) => {
            const quantity = Math.floor(Number(quantities[id]));

            return [id, quantity >= 1 ? Math.min(quantity, MAX_TICKET_QUANTITY) : fallback];
        })
    );
}
