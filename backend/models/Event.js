// models/Event.js
// The Event model (CP3): one document per fest event.
// `capacity` and `registeredCount` power seat management (CP4).
// registeredCount is mutated ONLY by atomic $inc operations (never by GETs).

const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Event description is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Event category is required"],
      trim: true,
    },
    venue: {
      type: String,
      required: [true, "Event venue is required"],
      trim: true,
    },
    organizer: {
      // Plain string for now. When CP5 adds the User model with an
      // Organizer role, this can become an ObjectId ref to that user.
      type: String,
      required: [true, "Event organizer is required"],
      trim: true,
    },
    eventDate: {
      type: Date,
      required: [true, "Event date is required"],
    },
    capacity: {
      type: Number,
      required: [true, "Event capacity is required"],
      min: [1, "Capacity must be at least 1"],
    },
    registeredCount: {
      // Denormalized counter of active registrations.
      // Incremented atomically together with creating a Registration document.
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true } // adds createdAt / updatedAt automatically
);

module.exports = mongoose.model("Event", eventSchema);
