// routes/eventRoutes.js
// Maps HTTP verbs + URL paths to controller functions.
// Routes contain NO business logic — they only dispatch (CP2).

const express = require("express");
const { getEvents, getEventById, createEvent } = require("../controllers/eventController");

const router = express.Router();

router.route("/").get(getEvents).post(createEvent);
router.route("/:id").get(getEventById);

module.exports = router;
