// controllers/eventController.js
// Controllers receive (req, res) from the router, run business logic /
// validation, talk to Mongoose models, and send JSON responses (CP2 + CP3).

const Event = require("../models/Event");

// Helper shared by all controllers: validate that a path param is a real
// MongoDB ObjectId (24 hex chars). Prevents casting errors later.
const isValidObjectId = (value) =>
  /^[0-9a-fA-F]{24}$/.test(value);

// GET /api/events
const getEvents = async (req, res) => {
  try {
    const events = await Event.find().sort({ eventDate: 1 });
    res.status(200).json({ success: true, count: events.length, events });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error while fetching events" });
  }
};

// GET /api/events/:id
const getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid event ID format" });
    }

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    res.status(200).json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error while fetching the event" });
  }
};

// POST /api/events
const createEvent = async (req, res) => {
  try {
    const { title, description, category, venue, organizer, eventDate, capacity } = req.body;

    // Explicit validation: never trust the client.
    if (!title || !description || !category || !venue || !organizer || !eventDate || capacity === undefined) {
      return res.status(400).json({
        success: false,
        message: "title, description, category, venue, organizer, eventDate and capacity are required",
      });
    }

    if (!Number.isInteger(capacity) || capacity < 1) {
      return res.status(400).json({ success: false, message: "capacity must be a positive integer" });
    }

    const parsedDate = new Date(eventDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ success: false, message: "eventDate must be a valid date" });
    }

    const event = await Event.create({
      title,
      description,
      category,
      venue,
      organizer,
      eventDate: parsedDate,
      capacity,
      // registeredCount defaults to 0 via the schema
    });

    res.status(201).json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error while creating the event" });
  }
};

module.exports = { getEvents, getEventById, createEvent, isValidObjectId };
