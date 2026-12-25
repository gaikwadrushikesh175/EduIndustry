const Application = require("../models/Application");
const router = require("express").Router();
const { authenticate, authorize } = require("../middleware/auth");
const Student = require("../models/Student");
const User = require("../models/User");
const { studentSkillObjects } = require("../utils/format");

// Get logged-in student's profile
router.get("/me", authenticate, authorize("student"), async (req, res, next) => {
  try {
    const student = await Student.findById(req.studentId);

    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    res.json(student);
  } catch (error) {
    next(error);
  }
});

// Update logged-in student's profile
router.put("/me", authenticate, authorize("student"), async (req, res, next) => {
  try {
    const allowed = [
      "name", "college", "course", "year", "branch",
      "skills", "interests", "bio", "availableDurationWeeks"
    ];

    const update = {};

    allowed.forEach((key) => {
      if (req.body[key] !== undefined) {
        update[key] = Array.isArray(req.body[key])
          ? req.body[key].join(", ")
          : req.body[key];
      }
    });

    const student = await Student.findByIdAndUpdate(
      req.studentId,
      update,
      { new: true, runValidators: true }
    );

    res.json(student);
  } catch (error) {
    next(error);
  }
});

// Add a skill
router.post("/me/skills", authenticate, authorize("student"), async (req, res, next) => {
  try {
    const skill = String(req.body.skill || "").trim();

    if (!skill) {
      return res.status(400).json({ message: "skill is required" });
    }

    const student = await Student.findById(req.studentId);
    const list = studentSkillObjects(student.skills).map((item) => item.name);

    if (!list.some((item) => item.toLowerCase() === skill.toLowerCase())) {
      list.push(skill);
    }

    student.skills = list.join(", ");
    await student.save();

    res.json(student);
  } catch (error) {
    next(error);
  }
});

// Remove a skill
router.delete("/me/skills/:skill", authenticate, authorize("student"), async (req, res, next) => {
  try {
    const student = await Student.findById(req.studentId);

    student.skills = studentSkillObjects(student.skills)
      .map((item) => item.name)
      .filter((item) =>
        item.toLowerCase() !== decodeURIComponent(req.params.skill).toLowerCase()
      )
      .join(", ");

    await student.save();
    res.json(student);
  } catch (error) {
    next(error);
  }
});

// Admin: Get all students
router.get("/", authenticate, authorize("admin"), async (req, res, next) => {
  try {
    const rows = await Student.find()
      .populate("user", "email isActive")
      .sort({ createdAt: -1 });

    res.json(rows.map((student) => ({
      ...student.toObject(),
      skills: studentSkillObjects(student.skills),
      status: student.user?.isActive === false ? "Blocked" : "Active"
    })));
  } catch (error) {
    next(error);
  }
});

// Admin: Update a student's profile and account email
router.put("/:id", authenticate, authorize("admin"), async (req, res, next) => {
  try {
    const allowed = [
      "name", "email", "college", "course", "year",
      "branch", "skills", "interests", "bio",
      "availableDurationWeeks", "status"
    ];

    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const update = {};

    allowed.forEach((key) => {
      if (req.body[key] !== undefined) {
        update[key] = req.body[key];
      }
    });

    if (update.skills !== undefined) {
      update.skills = Array.isArray(update.skills)
        ? update.skills.join(", ")
        : String(update.skills);
    }

    if (update.interests !== undefined) {
      update.interests = Array.isArray(update.interests)
        ? update.interests.join(", ")
        : String(update.interests);
    }

    // Update linked login account
    if (update.email !== undefined) {
      const email = String(update.email).trim().toLowerCase();

      if (!email) {
        return res.status(400).json({ message: "Email cannot be empty" });
      }

      if (student.user) {
        await User.findByIdAndUpdate(student.user, { email });
      }

      update.email = email;
    }

    // Update account active status
    if (update.status !== undefined) {
      if (!["Active", "Pending", "Blocked"].includes(update.status)) {
        return res.status(400).json({ message: "Invalid student status" });
      }

      if (student.user) {
        await User.findByIdAndUpdate(student.user, {
          isActive: update.status !== "Blocked"
        });
      }

      delete update.status;
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      student._id,
      update,
      { new: true, runValidators: true }
    ).populate("user", "email isActive");

    res.json({
      ...updatedStudent.toObject(),
      skills: studentSkillObjects(updatedStudent.skills),
      status: updatedStudent.user?.isActive === false ? "Blocked" : "Active"
    });
  } catch (error) {
    next(error);
  }
});

// Admin: Permanently delete a student
router.delete("/:id", authenticate, authorize("admin"), async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Remove applications belonging to this student
    await Application.deleteMany({ student: student._id });

    // Remove student profile
    await Student.findByIdAndDelete(student._id);

    // Remove associated login account
    if (student.user) {
      await User.findByIdAndDelete(student.user);
    }

    res.json({ message: "Student and associated account deleted successfully" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
