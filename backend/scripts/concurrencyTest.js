// scripts/concurrencyTest.js
// DEV-ONLY utility: proves the seat reservation is race-safe.
//
// Usage:  node scripts/concurrencyTest.js <eventId> <numberOfStudents>
//
// What it does:
//   1. Creates N fresh students via the API (so duplicate protection
//      cannot interfere — every student is new).
//   2. Fires N registration requests for the SAME event simultaneously.
//   3. Prints the status code distribution and the event's final
//      registeredCount, which must be <= the event's capacity.
//
// Expected result for capacity C and N requests:
//   exactly C responses with 201, the rest with 409 ("Event is full"),
//   and registeredCount === C.

require("dotenv").config();

const API = `http://localhost:${process.env.PORT || 5000}/api`;

const post = async (path, body) => {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json().catch(() => null) };
};

const run = async () => {
  const [, , eventId, countArg] = process.argv;
  const n = parseInt(countArg || "10", 10);

  if (!eventId) {
    console.error("Usage: node scripts/concurrencyTest.js <eventId> [count]");
    process.exit(1);
  }

  // 1. Create N fresh students.
  const students = [];
  for (let i = 0; i < n; i++) {
    const { data } = await post("/students", {
      name: `Race Tester ${Date.now()}-${i}`,
      email: `race-${Date.now()}-${i}@college.edu`,
    });
    students.push(data.student._id);
  }
  console.log(`Created ${students.length} students.`);

  // 2. Fire ALL registrations at the same moment.
  const results = await Promise.all(
    students.map((studentId) => post("/registrations", { studentId, eventId }))
  );

  // 3. Summarize.
  const summary = {};
  results.forEach((r) => {
    summary[r.status] = (summary[r.status] || 0) + 1;
  });
  console.log("Status distribution:", summary);

  results
    .filter((r) => r.status !== 201)
    .forEach((r) =>
      console.log(`  ${r.status}: ${r.data && r.data.message}`)
    );

  // 4. Verify the final state.
  const res = await fetch(`${API}/registrations/event/${eventId}`);
  const { event, totalRegistrations } = await res.json();
  console.log(
    `Final state: registeredCount=${event.registeredCount}, capacity=${event.capacity}, registrations=${totalRegistrations}`
  );

  const ok =
    event.registeredCount <= event.capacity &&
    event.registeredCount === totalRegistrations;
  console.log(ok ? "PASS: no overbooking." : "FAIL: counter mismatch!");
  process.exit(ok ? 0 : 1);
};

run();
