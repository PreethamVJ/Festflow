// Renders the event details modal as an HTML string.
// Open/close state lives in main.js; this module only builds markup.

import {
  escapeHtml,
  formatPrice,
  getAvailability,
  getSeatsLeft
} from "../utils/format.js";

function detailItem(label, value) {
  return `
    <div class="detail-item">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `;
}

export function renderEventModal(event) {
  if (!event) return "";

  const availability = getAvailability(event);
  const isFull = availability.status === "full";

  const registerButton = isFull
    ? `
      <button class="register-btn" type="button" disabled>
        Sold out
      </button>
    `
    : `
      <button
        class="register-btn"
        type="button"
        data-action="register"
        data-event-id="${event.id}"
      >
        ${event.price === 0 ? "Register for free" : `Register · ${formatPrice(event.price)}`}
        <span aria-hidden="true">↗</span>
      </button>
    `;

  return `
    <div class="modal-overlay" id="modal-overlay">
      <section
        class="event-modal cover-${event.theme}"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div class="modal-cover cover-${event.theme}">
          <span class="category-tag">${escapeHtml(event.category)}</span>
          <button
            class="modal-close"
            id="modal-close"
            type="button"
            aria-label="Close event details"
            data-action="close-modal"
          >
            ✕
          </button>
          <h2 id="modal-title">${escapeHtml(event.title)}</h2>
        </div>

        <div class="modal-content">
          <p class="modal-description">${escapeHtml(event.description)}</p>

          <div class="modal-details">
            ${detailItem("DATE", escapeHtml(event.fullDate))}
            ${detailItem("TIME", escapeHtml(event.time))}
            ${detailItem("VENUE", escapeHtml(event.venue))}
            ${detailItem("ORGANIZED BY", escapeHtml(event.organizer))}
            ${detailItem(
              "AVAILABILITY",
              `${getSeatsLeft(event)} of ${event.capacity} seats left`
            )}
            ${detailItem("ENTRY", formatPrice(event.price))}
          </div>

          ${registerButton}

          <p class="modal-footnote">
            Registration and ticket booking will be connected to the
            FestFlow backend in a later phase.
          </p>
        </div>
      </section>
    </div>
  `;
}
