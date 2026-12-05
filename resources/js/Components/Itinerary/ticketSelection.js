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
