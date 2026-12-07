// Filtering logic for the event discovery page.
// Keeps search + category rules in one place, separate from rendering.

/**
 * Match an event against the current search query and active category.
 * Search covers title, category, venue and organizer.
 */
function matchesQuery(event, query) {
  const haystack = [
    event.title,
    event.category,
    event.venue,
    event.organizer
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(query);
}

/**
 * Combine category filter and search filter.
 * They intentionally work together: an event must pass BOTH.
 */
export function filterEvents(events, { query = "", category = "All" }) {
  const normalizedQuery = query.toLowerCase().trim();

  return events.filter((event) => {
    const matchesCategory =
      category === "All" || event.category === category;

    const matchesSearch =
      normalizedQuery === "" || matchesQuery(event, normalizedQuery);

    return matchesCategory && matchesSearch;
  });
}

/**
 * Derive the category list from the data itself, so adding a new
 * event with a new category automatically adds a new filter pill.
 */
export function getCategories(events) {
  return ["All", ...new Set(events.map((event) => event.category))];
}
