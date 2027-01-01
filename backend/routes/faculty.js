const express = require("express");
const router = express.Router();

const Faculty = require("../models/Faculty");
const { authenticate, authorize } = require("../middleware/auth");

router.use(authenticate, authorize("admin"));

// GET all faculty
router.get("/", async (req, res) => {
  try {
    const faculty = await Faculty.find().sort({ createdAt: -1 });
    res.json(faculty);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch faculty." });
  }
});

// ADD faculty
router.post("/", async (req, res) => {
  try {
    const { name, email, department, expertise, projects, status } = req.body;

    const faculty = await Faculty.create({
      name,
      email,
      department,
      expertise,
      projects,
      status
    });

    res.status(201).json(faculty);
  } catch (error) {
    res.status(400).json({
      message: error.code === 11000
        ? "Faculty email already exists."
        : error.message
    });
  }
});

// UPDATE faculty
router.put("/:id", async (req, res) => {
  try {
    const faculty = await Faculty.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!faculty) {
      return res.status(404).json({ message: "Faculty not found." });
    }

    res.json(faculty);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE faculty
router.delete("/:id", async (req, res) => {
  try {
    const faculty = await Faculty.findByIdAndDelete(req.params.id);

    if (!faculty) {
      return res.status(404).json({ message: "Faculty not found." });
    }

    res.json({ message: "Faculty deleted successfully." });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;