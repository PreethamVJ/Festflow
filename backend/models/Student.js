// models/Student.js
// Minimal Student identity used by the registration system (CP4).
// NOTE: This is intentionally NOT the full auth user. CP5 will introduce the
// User model (password, roles, JWT). This model only carries the fields the
// registration flow needs today, so we are not inventing auth fields early.

const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Student name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Student email is required"],
      unique: true, // creates a unique index in MongoDB
      lowercase: true,
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Student", studentSchema);
