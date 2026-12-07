// models/Registration.js
// A Registration is the JOIN DOCUMENT between a Student and an Event (CP4.1).
// Instead of embedding arrays inside User/Event documents, we keep a separate
// collection: it scales, can hold its own metadata, and lets the database
// enforce "one registration per student per event" with a compound index.

const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student", // enables Registration.find(...).populate("student")
      required: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event", // enables Registration.find(...).populate("event")
      required: true,
    },
  },
  { timestamps: true } // createdAt doubles as the registration timestamp
);

// DATABASE-LEVEL duplicate protection (CP4.2).
// Even if two requests race past the controller's findOne() check at the same
// millisecond, MongoDB itself rejects the second insert with error code 11000.
registrationSchema.index({ student: 1, event: 1 }, { unique: true });

module.exports = mongoose.model("Registration", registrationSchema);
