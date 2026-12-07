// scripts/seed.js
// DEV-ONLY utility: wipes and repopulates the database with a small, realistic
// dataset so the registration APIs can be tested immediately.
// This file is NEVER imported by server.js — it is run manually via:
//   npm run seed   (inside backend/)

require("dotenv").config();

const mongoose = require("mongoose");

const Event = require("../models/Event");
const Student = require("../models/Student");
const Registration = require("../models/Registration");

const events = [
  { title: "Neon Nights", category: "Music", venue: "Main Auditorium", organizer: "Campus Music Club", eventDate: "2026-11-28T18:00:00Z", capacity: 500, description: "An unforgettable night of music, lights and campus energy." },
  { title: "Hack the Horizon", category: "Technology", venue: "Innovation Lab", organizer: "Tech Society", eventDate: "2026-12-02T09:00:00Z", capacity: 100, description: "Build something extraordinary. 24 hours. One big idea." },
  { title: "Canvas & Coffee", category: "Arts", venue: "Open Courtyard", organizer: "Creative Circle", eventDate: "2026-12-05T10:00:00Z", capacity: 60, description: "Slow mornings, paint, coffee and conversations." },
  { title: "Battle of Bands", category: "Music", venue: "Outdoor Arena", organizer: "Campus Music Club", eventDate: "2026-12-08T17:30:00Z", capacity: 300, description: "Campus bands take the stage. You decide the winner." },
  { title: "Startup Sprint", category: "Technology", venue: "Seminar Hall B", organizer: "Innovation Cell", eventDate: "2026-12-12T09:30:00Z", capacity: 80, description: "Pitch ideas, find teammates and turn concepts into products." },
  { title: "Midnight Carnival", category: "Festival", venue: "Campus Grounds", organizer: "Student Council", eventDate: "2026-12-15T16:00:00Z", capacity: 1000, description: "Food stalls, games, performances and a campus-wide celebration." },
];

const students = [
  { name: "Aarav Sharma", email: "aarav@college.edu" },
  { name: "Priya Nair", email: "priya@college.edu" },
  { name: "Rohan Verma", email: "rohan@college.edu" },
];

const seed = async () => {
  try {
    const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/festflow";
    await mongoose.connect(uri);
    console.log("Connected. Seeding...");

    // Wipe existing data so seeding is repeatable.
    await Promise.all([
      Event.deleteMany({}),
      Student.deleteMany({}),
      Registration.deleteMany({}),
    ]);

    const createdEvents = await Event.insertMany(events);
    const createdStudents = await Student.insertMany(students);

    console.log(`Seeded ${createdEvents.length} events and ${createdStudents.length} students.`);
    console.log("\nEvent IDs:");
    createdEvents.forEach((e) => console.log(`  ${e.title}: ${e._id}`));
    console.log("\nStudent IDs:");
    createdStudents.forEach((s) => console.log(`  ${s.name}: ${s._id}`));
    console.log("\nNo registrations seeded — create them via POST /api/registrations.");
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();
