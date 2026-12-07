// Small formatting / safety helpers shared by the UI components.

/**
 * Escape user-controlled or untrusted strings before they are placed
 * inside HTML template strings. Used for the search echo and event fields.
 */
export function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[character]
  );
}

/** Price is stored as a number; 0 means free entry. */
export function formatPrice(price) {
  return price === 0 ? "Free" : `₹${price}`;
}

/** Short price label used on cards (FREE stands out more). */
export function formatPriceLabel(price) {
  return price === 0 ? "FREE" : `₹${price}`;
}

export function getSeatsLeft(event) {
  return Math.max(0, event.capacity - event.registered);
}

/**
 * Derive an availability status from capacity vs registered count.
 * Used for card badges and the register button state.
 */
export function getAvailability(event) {
  const seatsLeft = getSeatsLeft(event);
  const ratio = event.registered / event.capacity;

  if (seatsLeft === 0) {
    return { status: "full", label: "Sold out" };
  }

  if (ratio >= 0.9 || seatsLeft <= 20) {
    return { status: "almost", label: `Only ${seatsLeft} left` };
  }

  return { status: "open", label: `${seatsLeft} seats left` };
}
