
import './style.css';

const events = [
  {
    id: 1,
    title: "Neon Nights",
    category: "Music",
    date: "NOV 28",
    fullDate: "November 28, 2026",
    venue: "Main Auditorium",
    price: 299,
    attendees: 420,
    theme: "neon",
    description: "An unforgettable night of music, lights and campus energy.",
    organizer: "Campus Music Club",
    time: "6:00 PM onwards"
  },
  {
    id: 2,
    title: "Hack the Horizon",
    category: "Technology",
    date: "DEC 02",
    fullDate: "December 2, 2026",
    venue: "Innovation Lab",
    price: 0,
    attendees: 180,
    theme: "tech",
    description: "Build something extraordinary. 24 hours. One big idea.",
    organizer: "Tech Society",
    time: "9:00 AM"
  },
  {
    id: 3,
    title: "Canvas & Coffee",
    category: "Arts",
    date: "DEC 05",
    fullDate: "December 5, 2026",
    venue: "Open Courtyard",
    price: 149,
    attendees: 95,
    theme: "art",
    description: "Slow mornings, paint, coffee and conversations.",
    organizer: "Creative Circle",
    time: "10:00 AM"
  },
  {
    id: 4,
    title: "Battle of Bands",
    category: "Music",
    date: "DEC 08",
    fullDate: "December 8, 2026",
    venue: "Outdoor Arena",
    price: 199,
    attendees: 350,
    theme: "bands",
    description: "Campus bands take the stage. You decide the winner.",
    organizer: "Campus Music Club",
    time: "5:30 PM"
  },
  {
    id: 5,
    title: "Startup Sprint",
    category: "Technology",
    date: "DEC 12",
    fullDate: "December 12, 2026",
    venue: "Seminar Hall B",
    price: 0,
    attendees: 120,
    theme: "startup",
    description: "Pitch ideas, find teammates and turn concepts into products.",
    organizer: "Innovation Cell",
    time: "9:30 AM"
  },
  {
    id: 6,
    title: "Midnight Carnival",
    category: "Festival",
    date: "DEC 15",
    fullDate: "December 15, 2026",
    venue: "Campus Grounds",
    price: 349,
    attendees: 800,
    theme: "carnival",
    description: "Food stalls, games, performances and a campus-wide celebration.",
    organizer: "Student Council",
    time: "4:00 PM onwards"
  }
];

const categories = ["All", "Music", "Technology", "Arts", "Festival"];

const state = {
  activeCategory: "All",
  searchQuery: "",
  selectedEventId: null
};

const app = document.querySelector("#app");

function renderEventCard(event) {
  return `
    <article class="event-card">
      <div class="event-cover cover-${event.theme}">
        <span class="category-tag">${event.category}</span>
        <span class="cover-index">FF / 0${event.id}</span>
        <div class="cover-title">${event.title}</div>
        <span class="cover-decoration"></span>
      </div>

      <div class="event-content">
        <div class="event-date">${event.date}</div>
        <h3>${event.title}</h3>
        <p class="event-description">${event.description}</p>

        <div class="event-meta">
          <span>⌖ ${event.venue}</span>
          <span>◉ ${event.attendees} interested</span>
        </div>

        <div class="event-footer">
          <strong>${event.price === 0 ? "FREE" : `₹${event.price}`}</strong>
          <button class="event-btn" data-event-id="${event.id}">
            View details ↗
          </button>
        </div>
      </div>
    </article>
  `;
}

function getFilteredEvents() {
  return events.filter(event => {
    const matchesCategory =
      state.activeCategory === "All" ||
      event.category === state.activeCategory;

    const query = state.searchQuery.toLowerCase().trim();

    const matchesSearch =
      event.title.toLowerCase().includes(query) ||
      event.venue.toLowerCase().includes(query) ||
      event.category.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });
}

function renderModal() {
  if (!state.selectedEventId) return "";

  const event = events.find(
    event => event.id === state.selectedEventId
  );

  if (!event) return "";

  return `
    <div class="modal-overlay" id="modal-overlay">
      <section class="event-modal" role="dialog" aria-modal="true"
        aria-labelledby="modal-title">

        <div class="modal-cover cover-${event.theme}">
          <span class="category-tag">${event.category}</span>
          <button class="modal-close" id="modal-close" aria-label="Close modal">
            ✕
          </button>
          <h2>${event.title}</h2>
        </div>

        <div class="modal-content">
          <p class="modal-description">${event.description}</p>

          <div class="modal-details">
            <div class="detail-item">
              <span>DATE</span>
              <strong>${event.fullDate}</strong>
            </div>

            <div class="detail-item">
              <span>TIME</span>
              <strong>${event.time}</strong>
            </div>

            <div class="detail-item">
              <span>VENUE</span>
              <strong>${event.venue}</strong>
            </div>

            <div class="detail-item">
              <span>ORGANIZED BY</span>
              <strong>${event.organizer}</strong>
            </div>

            <div class="detail-item">
              <span>ATTENDEES INTERESTED</span>
              <strong>${event.attendees}</strong>
            </div>

            <div class="detail-item">
              <span>ENTRY</span>
              <strong>${event.price === 0 ? "Free" : `₹${event.price}`}</strong>
            </div>
          </div>

          <button class="register-btn" id="register-btn">
            ${event.price === 0 ? "Register for free" : `Register · ₹${event.price}`}
            <span>↗</span>
          </button>

          <p class="modal-footnote">
            Registration and ticket booking will be enabled in a later phase.
          </p>
        </div>
      </section>
    </div>
  `;
}

function render() {
  const filteredEvents = getFilteredEvents();

  app.innerHTML = `
    <header class="navbar">
      <a class="brand" href="#">
        <span class="brand-mark">F</span>
        festflow<span class="brand-dot">.</span>
      </a>

      <nav class="nav-links">
        <a class="active" href="#">Discover</a>
        <a href="#events">Events</a>
        <a href="#about">About</a>
      </nav>

      <button class="nav-cta" id="organize-btn">Organize an event ↗</button>
    </header>

    <main>
      <section class="hero">
        <div class="hero-label">
          <span class="live-dot"></span>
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
          <div><strong>${events.length.toString().padStart(2, "0")}</strong><span>Events featured</span></div>
          <div><strong>1.9K+</strong><span>Campus community</span></div>
          <div><strong>∞</strong><span>Things to experience</span></div>
        </div>

        <div class="hero-graphic">
          <div class="graphic-orbit orbit-one"></div>
          <div class="graphic-orbit orbit-two"></div>
          <div class="graphic-core">F<span>.</span></div>
          <span class="graphic-word word-one">DISCOVER</span>
          <span class="graphic-word word-two">CONNECT</span>
          <span class="graphic-word word-three">EXPERIENCE</span>
        </div>
      </section>

      <section class="events-section" id="events">
        <div class="section-heading">
          <div>
            <div class="section-eyebrow">THE CAMPUS BUZZ</div>
            <h2>Find your next <span>thing.</span></h2>
          </div>
          <span class="event-count">${filteredEvents.length} EVENTS FOUND</span>
        </div>

        <div class="discovery-controls">
          <div class="search-box">
            <span>⌕</span>
            <input
              id="search-input"
              type="text"
              placeholder="Search events or venues..."
              value="${state.searchQuery}"
            />
          </div>

          <div class="category-filters">
            ${categories.map(category => `
              <button
                class="filter-btn ${state.activeCategory === category ? "selected" : ""}"
                data-category="${category}"
              >${category}</button>
            `).join("")}
          </div>
        </div>

        <div class="event-grid">
          ${filteredEvents.length
            ? filteredEvents.map(renderEventCard).join("")
            : `<div class="empty-state">
                <h3>No events found</h3>
                <p>Try another search or category.</p>
              </div>`
          }
        </div>
      </section>

      <section class="organizer-banner" id="about">
        <div>
          <span class="section-eyebrow">MADE FOR THE PEOPLE WHO MAKE IT HAPPEN</span>
          <h2>Got an event?<br>Make it <span>happen here.</span></h2>
          <p>Bring your campus ideas to life. Let people find you.</p>
        </div>
        <button id="banner-organize-btn" class="primary-btn">Start organizing ↗</button>
      </section>
    </main>

    <footer class="footer">
      <a class="brand" href="#"><span class="brand-mark">F</span> festflow.</a>
      <span>Built for campus culture.</span>
      <span>© 2026 FESTFLOW</span>
    </footer>

    ${renderModal()}
  `;

  bindEvents();
}

function openEvent(eventId) {
  state.selectedEventId = eventId;
  render();

  document.body.style.overflow = "hidden";
  document.querySelector("#modal-close")?.focus();
}

function closeEvent() {
  state.selectedEventId = null;
  document.body.style.overflow = "";
  render();
}

function bindEvents() {
  const searchInput = document.querySelector("#search-input");

  searchInput.addEventListener("input", event => {
    state.searchQuery = event.target.value;
    const cursorPosition = event.target.selectionStart;
    render();

    const updatedInput = document.querySelector("#search-input");
    updatedInput.focus();
    updatedInput.setSelectionRange(cursorPosition, cursorPosition);
  });

  document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", () => {
      state.activeCategory = button.dataset.category;
      render();
    });
  });

  document.querySelectorAll(".event-btn").forEach(button => {
    button.addEventListener("click", () => {
      openEvent(Number(button.dataset.eventId));
    });
  });

  document.querySelector("#organize-btn").addEventListener("click", () => {
    alert("Organizer portal coming in a later phase.");
  });

  document.querySelector("#banner-organize-btn").addEventListener("click", () => {
    alert("Organizer portal coming in a later phase.");
  });

  document.querySelector("#modal-close")?.addEventListener("click", closeEvent);

  document.querySelector("#modal-overlay")?.addEventListener("click", event => {
    if (event.target.id === "modal-overlay") {
      closeEvent();
    }
  });

  document.querySelector("#register-btn")?.addEventListener("click", () => {
    alert("Registration will be connected to our backend in a later phase.");
  });

  document.addEventListener("keydown", handleKeydown);
}

function handleKeydown(event) {
  if (event.key === "Escape" && state.selectedEventId !== null) {
    closeEvent();
  }
}

render();
