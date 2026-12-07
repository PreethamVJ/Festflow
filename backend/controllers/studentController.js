// controllers/studentController.js
// Minimal student CRUD used for testing the registration flow before CP5
// adds real signup/login. No sensitive auth fields exist on this model yet.

const Student = require("../models/Student");
const { isValidObjectId } = require("./eventController");

// GET /api/students
const getStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: students.length, students });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error while fetching students" });
  }
};

// GET /api/students/:id
const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid student ID format" });
    }

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    res.status(200).json({ success: true, student });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error while fetching the student" });
  }
};

// POST /api/students
const createStudent = async (req, res) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({ success: false, message: "name and email are required" });
    }

    const student = await Student.create({ name, email });
    res.status(201).json({ success: true, student });
  } catch (error) {
    // Duplicate email violates the unique index -> MongoDB error code 11000.
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "A student with this email already exists" });
    }
    res.status(500).json({ success: false, message: "Server error while creating the student" });
  }
};

module.exports = { getStudents, getStudentById, createStudent };
