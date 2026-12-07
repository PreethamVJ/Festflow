// controllers/registrationController.js
// The heart of CP4:
//   - registerForEvent        (CP4.4/4.5: transactional + atomic seat reservation)
//   - getEventRegistrations   (CP4.6 API 1)
//   - getStudentRegistrations (CP4.6 API 2)

const mongoose = require("mongoose");

const Event = require("../models/Event");
const Student = require("../models/Student");
const Registration = require("../models/Registration");
const { isValidObjectId } = require("./eventController");

/* ------------------------------------------------------------------ */
/* POST /api/registrations  — register a student for an event          */
/* ------------------------------------------------------------------ */
/*
 * Why a transaction?
 * Two writes must succeed or fail together:
 *   1. Event.registeredCount  +1   (seat reservation)
 *   2. A new Registration document (the "ticket")
 * If only one succeeded, the event would show a seat taken with no ticket,
 * or a ticket with no seat counted.
 *
 * Why findOneAndUpdate with $expr instead of findById + save?
 * "check capacity, then increment" as two steps is a race condition: two
 * concurrent requests can both see 1 seat left and both increment.
 * The filter below makes the CHECK AND INCREMENT one atomic server-side
 * operation: the update only matches while registeredCount < capacity.
 *
 * Transactions require a MongoDB replica set (standalone mongod cannot run
 * them) — see the README/testing notes.
 */

// MongoDB marks some transaction failures (e.g. WriteConflict, code 112)
// with the TransientTransactionError label and expects the CALLER to retry
// the whole transaction. We retry a small number of times before giving up.
const MAX_TRANSACTION_RETRIES = 5;

/*
 * Runs ONE attempt of the transactional registration.
 * Returns a plain result object ({ status, body, retriable }) instead of
 * writing the response directly, so the caller can decide whether to retry.
 */
const attemptTransactionalRegistration = async (studentId, eventId) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // 1. Fast duplicate check (the unique index is the real safety net).
    const existing = await Registration.findOne({ student: studentId, event: eventId }).session(session);
    if (existing) {
      await session.abortTransaction();
      return {
        status: 409,
        body: { success: false, message: "Student is already registered for this event" },
      };
    }

    // 2. ATOMIC seat reservation: only matches a document where
    //    registeredCount < capacity, and increments it in one operation.
    const updatedEvent = await Event.findOneAndUpdate(
      { _id: eventId, $expr: { $lt: ["$registeredCount", "$capacity"] } },
      { $inc: { registeredCount: 1 } },
      { new: true, session } // new: true -> return the updated doc
    );

    // null means the filter didn't match => event is full.
    if (!updatedEvent) {
      await session.abortTransaction();
      return {
        status: 409,
        body: { success: false, message: "Event is full" },
      };
    }

    // 3. Create the registration document. Note the array form: when passed
    //    a session, .create() expects an array and returns an array.
    const registrations = await Registration.create(
      [{ student: studentId, event: eventId }],
      { session }
    );

    // 4. Both writes succeeded -> make them permanent.
    await session.commitTransaction();

    return {
      status: 201,
      body: {
        success: true,
        message: "Registered successfully",
        registration: registrations[0],
        event: {
          _id: updatedEvent._id,
          title: updatedEvent.title,
          capacity: updatedEvent.capacity,
          registeredCount: updatedEvent.registeredCount,
        },
      },
    };
  } catch (error) {
    // Undo everything if anything above threw (e.g. duplicate key race).
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    // 11000 = duplicate key: two concurrent requests for the same pair raced
    // past the findOne check; the unique index stopped the second insert.
    if (error.code === 11000) {
      return {
        status: 409,
        body: { success: false, message: "Student is already registered for this event" },
      };
    }

    // WriteConflict (112) and friends are labeled TransientTransactionError:
    // the caller is EXPECTED to retry the whole transaction.
    const isTransient =
      (typeof error.hasErrorLabel === "function" &&
        error.hasErrorLabel("TransientTransactionError")) ||
      error.code === 112;

    if (isTransient) {
      return { status: 503, retriable: true, body: null };
    }

    // Transactions are unsupported on a standalone mongod — surface a clear
    // message instead of failing silently.
    if (error.code === 20 || /Transaction numbers/i.test(error.message)) {
      return {
        status: 500,
        body: {
          success: false,
          message:
            "MongoDB transactions require a replica set. Start mongod with --replSet (see README).",
        },
      };
    }

    console.error("Registration error:", error);
    return {
      status: 500,
      body: { success: false, message: "Server error while registering" },
    };
  } finally {
    // Always release the session back to the pool.
    await session.endSession();
  }
};

/*
 * POST /api/registrations
 * Orchestrates one registration: validate -> check existence (outside the
 * transaction) -> run the transaction (with retries) -> respond.
 */
const registerForEvent = async (req, res) => {
  const { studentId, eventId } = req.body;

  // ---- Input validation (before touching the database) ----
  if (!studentId || !eventId) {
    return res.status(400).json({ success: false, message: "studentId and eventId are required" });
  }
  if (!isValidObjectId(studentId) || !isValidObjectId(eventId)) {
    return res.status(400).json({ success: false, message: "studentId and eventId must be valid IDs" });
  }

  // ---- Existence checks OUTSIDE the transaction ----
  // These are read-only, so they don't need transactional atomicity.
  // Keeping them out also avoids a real WiredTiger pitfall observed in
  // testing: a transaction that first READS a document and then WRITES to
  // that same document can fail with WriteConflict (code 112) because
  // operations inside transactions cannot yield. After this change, the
  // atomic update below is the FIRST touch of the event document inside
  // the transaction.
  const [student, event] = await Promise.all([
    Student.findById(studentId),
    Event.findById(eventId),
  ]);
  if (!student) {
    return res.status(404).json({ success: false, message: "Student not found" });
  }
  if (!event) {
    return res.status(404).json({ success: false, message: "Event not found" });
  }

  // ---- Run the transaction, retrying transient failures ----
  // Jittered exponential backoff: when N clients conflict at once,
  // retrying ALL of them simultaneously just makes them conflict again.
  // Random sleep spreads them out, which lets each attempt make progress.
  for (let attempt = 1; attempt <= MAX_TRANSACTION_RETRIES; attempt++) {
    const result = await attemptTransactionalRegistration(studentId, eventId);

    // Transient errors (write conflicts with concurrent registrations):
    // back off and try the whole transaction again. On the LAST attempt,
    // fall through to the exhaustion handling below instead of returning.
    if (result.retriable) {
      if (attempt < MAX_TRANSACTION_RETRIES) {
        const backoffMs = 50 * Math.pow(2, attempt - 1) + Math.floor(Math.random() * 50);
        await new Promise((resolve) => setTimeout(resolve, backoffMs));
        continue;
      }
      break;
    }
    return res.status(result.status).json(result.body);
  }

  // All retries exhausted (heavy contention). Tell the client WHAT happened:
  // if the event is now full, the honest answer is 409, not a generic 503.
  const currentEvent = await Event.findById(eventId).select("capacity registeredCount");
  if (currentEvent && currentEvent.registeredCount >= currentEvent.capacity) {
    return res.status(409).json({ success: false, message: "Event is full" });
  }
  return res.status(503).json({
    success: false,
    message: "Registration could not be completed due to concurrent activity. Please try again.",
  });
};

/* ------------------------------------------------------------------ */
/* CP4.6 — API 1: GET /api/registrations/event/:eventId                */
/* ------------------------------------------------------------------ */
/*
 * Returns the attendee list for one event.
 * - validates the ID format (400) before querying
 * - 404 if the event itself does not exist
 * - populate("student", "name email") replaces the ObjectId with a
 *   sub-document, but ONLY the selected fields (privacy: we do not leak
 *   anything else the student model might gain later)
 * - zero registrations is a SUCCESS case: 200 + empty array, not an error
 * - read-only: registeredCount is never touched here
 */
const getEventRegistrations = async (req, res) => {
  try {
    const { eventId } = req.params;

    if (!isValidObjectId(eventId)) {
      return res.status(400).json({ success: false, message: "Invalid event ID format" });
    }

    // Check the event exists FIRST, so "event missing" and "no attendees"
    // produce clearly different responses.
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    const registrations = await Registration.find({ event: eventId })
      .populate("student", "name email") // ref -> real student docs, whitelisted fields
      .select("student createdAt")       // registration metadata we expose
      .sort({ createdAt: -1 });          // newest attendees first

    res.status(200).json({
      success: true,
      event: {
        _id: event._id,
        title: event.title,
        capacity: event.capacity,
        registeredCount: event.registeredCount,
      },
      totalRegistrations: registrations.length,
      registrations,
    });
  } catch (error) {
    console.error("getEventRegistrations error:", error);
    res.status(500).json({ success: false, message: "Server error while fetching event registrations" });
  }
};

/* ------------------------------------------------------------------ */
/* CP4.6 — API 2: GET /api/registrations/student/:studentId            */
/* ------------------------------------------------------------------ */
/*
 * Returns everything a student is registered for.
 * - validates the ID format (400)
 * - 404 if the student does not exist
 * - populate("event", ...) pulls event details into each registration
 * - zero registrations is a SUCCESS case: 200 + empty array
 */
const getStudentRegistrations = async (req, res) => {
  try {
    const { studentId } = req.params;

    if (!isValidObjectId(studentId)) {
      return res.status(400).json({ success: false, message: "Invalid student ID format" });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    const registrations = await Registration.find({ student: studentId })
      .populate("event", "title category venue eventDate capacity registeredCount")
      .select("event createdAt")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      student: {
        _id: student._id,
        name: student.name,
        email: student.email,
      },
      totalRegistrations: registrations.length,
      registrations,
    });
  } catch (error) {
    console.error("getStudentRegistrations error:", error);
    res.status(500).json({ success: false, message: "Server error while fetching student registrations" });
  }
};

module.exports = {
  registerForEvent,
  getEventRegistrations,
  getStudentRegistrations,
};

