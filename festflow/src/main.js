// FestFlow CP1 — entry point.
// Renders the page shell ONCE, then only re-renders the event grid when
// search/category changes. All clicks are handled through delegation, so
// listeners are never duplicated during re-renders.

import "./style.css";

import { events } from "./data/events.js";
import { filterEvents, getCategories } from "./utils/filters.js";
import { escapeHtml } from "./utils/format.js";
import { renderEventCard, renderEmptyState } from "./components/eventCard.js";
import { renderEventModal } from "./components/eventModal.js";

const app = document.querySelector("#app");
const modalRoot = document.querySelector("#modal-root");

const state = {
  searchQuery: "",
  activeCategory: "All",
  selectedEventId: null,
  lastFocusedElement: null
};

const categories = getCategories(events);

/* ------------------------------------------------------------------ */
/* Shell (rendered once)                                               */
/* ------------------------------------------------------------------ */

function renderFilterButtons() {
  return categories
    .map(
      (category) => `
      <button
        class="filter-btn ${state.activeCategory === category ? "selected" : ""}"
        type="button"
        data-action="set-category"
        data-category="${escapeHtml(category)}"
        aria-pressed="${state.activeCategory === category}"
      >
        ${escapeHtml(category)}
      </button>
    `
    )
    .join("");
}

function renderShell() {
  app.innerHTML = `
    <header class="navbar">
      <a class="brand" href="#">
        <span class="brand-mark" aria-hidden="true">F</span>
        festflow<span class="brand-dot">.</span>
      </a>

      <nav class="nav-links" aria-label="Primary">
        <a class="active" href="#">Discover</a>
        <a href="#events">Events</a>
        <a href="#about">About</a>
      </nav>

      <button class="nav-cta" type="button" data-action="organize">
        Organize an event ↗
      </button>
    </header>

    <main>
      <section class="hero">
        <div class="hero-label">
          <span class="live-dot" aria-hidden="true"></span>
          YOUR CAMPUS. YOUR CULTURE. YOUR MOMENT.
        </div>

        <h1>Campus life,<br><span>in full flow.</span></h1>

        <p class="hero-description">
          Discover what's happening around you. Find your people.
          Make every college day count.
        </p>

        <div class="hero-actions">
          <a href="#events" class="primary-btn">Explore events ↓</a>
          <span class="hero-note">The next memory starts here.</span>
        </div>

        <div class="hero-stats">
          <div><strong>${events.length}</strong><span>Events featured</span></div>
          <div><strong>1.9K+</strong><span>Campus community</span></div>
          <div><strong>∞</strong><span>Things to experience</span></div>
        </div>

        <div class="hero-visual" aria-hidden="true">
          <div class="ticket ticket-neon"><span>NOV 28</span><em>Neon Nights</em></div>
          <div class="ticket ticket-tech"><span>DEC 02</span><em>Hack the Horizon</em></div>
          <div class="ticket ticket-carnival"><span>DEC 15</span><em>Midnight Carnival</em></div>
        </div>
      </section>

      <section class="events-section" id="events">
        <div class="section-heading">
          <div>
            <div class="section-eyebrow">THE CAMPUS BUZZ</div>
            <h2>Find your next <span>thing.</span></h2>
          </div>
          <span class="event-count" id="event-count" role="status"></span>
        </div>

        <div class="discovery-controls">
          <div class="search-box">
            <span aria-hidden="true">⌕</span>
            <input
              id="search-input"
              type="search"
              placeholder="Search events, categories or venues..."
              aria-label="Search events by name, category or venue"
              value="${escapeHtml(state.searchQuery)}"
            />
          </div>

          <div class="category-filters" role="group" aria-label="Filter by category">
            ${renderFilterButtons()}
          </div>
        </div>

        <div class="event-grid" id="event-grid"></div>
      </section>

      <section class="organizer-banner" id="about">
        <div>
          <span class="section-eyebrow">MADE FOR THE PEOPLE WHO MAKE IT HAPPEN</span>
          <h2>Got an event?<br>Make it <span>happen here.</span></h2>
          <p>Bring your campus ideas to life. Let people find you.</p>
        </div>
        <button class="primary-btn" type="button" data-action="organize">
          Start organizing ↗
        </button>
      </section>
    </main>

    <footer class="footer">
      <a class="brand" href="#"><span class="brand-mark">F</span> festflow.</a>
      <span>Built for campus culture.</span>
      <span>© 2026 FESTFLOW</span>
    </footer>
  `;
}
