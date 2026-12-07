// Renders a single event card as an HTML string.
// Pure function: takes an event, returns markup. No listeners here —
// main.js handles clicks via delegation on the grid container.

import {
  escapeHtml,
  formatPriceLabel,
  getAvailability
} from "../utils/format.js";

export function renderEventCard(event) {
  const availability = getAvailability(event);

  return `
    <article class="event-card" data-event-id="${event.id}">
      <div class="event-cover cover-${event.theme}">
        <div class="cover-top">
          <span class="category-tag">${escapeHtml(event.category)}</span>
          <span class="availability-badge availability-${availability.status}">
            ${availability.label}
          </span>
        </div>

        <div class="cover-bottom">
          <span class="cover-index">FF / 0${event.id}</span>
          <div class="cover-title">${escapeHtml(event.title)}</div>
        </div>

        <span class="cover-decoration" aria-hidden="true"></span>
      </div>

      <div class="event-content">
        <div class="event-date">${escapeHtml(event.dateLabel)}</div>
        <h3 class="event-title">${escapeHtml(event.title)}</h3>
        <p class="event-description">${escapeHtml(event.description)}</p>

        <div class="event-meta">
          <span class="meta-item">⌖ ${escapeHtml(event.venue)}</span>
          <span class="meta-item">◉ ${event.registered} joined</span>
        </div>

        <div class="event-footer">
          <strong class="event-price">${formatPriceLabel(event.price)}</strong>
          <button
            class="event-btn"
            type="button"
            data-action="open-event"
            data-event-id="${event.id}"
          >
            View details ↗
          </button>
        </div>
      </div>
    </article>
  `;
}

/** Empty state shown when search + filters match nothing. */
export function renderEmptyState() {
  return `
    <div class="empty-state">
      <span class="empty-icon" aria-hidden="true">⌕</span>
      <h3>No events found</h3>
      <p>Nothing matches your search or category right now.</p>
      <button class="ghost-btn" type="button" data-action="clear-search">
        Clear search &amp; filters
      </button>
    </div>
  `;
}
