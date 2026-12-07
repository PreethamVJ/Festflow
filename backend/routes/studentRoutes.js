// routes/studentRoutes.js

const express = require("express");
const { getStudents, getStudentById, createStudent } = require("../controllers/studentController");

const router = express.Router();

router.route("/").get(getStudents).post(createStudent);
router.route("/:id").get(getStudentById);

module.exports = router;
