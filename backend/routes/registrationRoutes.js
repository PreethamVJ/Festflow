// routes/registrationRoutes.js
// Route ORDER matters: /event/:eventId and /student/:studentId are static
// prefixes, so they can safely live alongside POST / without conflicts.

const express = require("express");
const {
  registerForEvent,
  getEventRegistrations,
  getStudentRegistrations,
} = require("../controllers/registrationController");

const router = express.Router();

router.route("/").post(registerForEvent);                    // CP4.4/4.5
router.route("/event/:eventId").get(getEventRegistrations);   // CP4.6 API 1
router.route("/student/:studentId").get(getStudentRegistrations); // CP4.6 API 2

module.exports = router;
