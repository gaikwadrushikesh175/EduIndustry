const Application = require("../models/Application");
const router = require("express").Router();
const { authenticate, authorize } = require("../middleware/auth");
const Student = require("../models/Student");
const User = require("../models/User");
const { studentSkillObjects, splitList } = require("../utils/format");

function normalizeSkillLevels(value) {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item) => item && typeof item === "object")
    .map((item) => ({
      name: String(item.name || "").trim(),
      level: Number(item.level)
    }))
    .filter(
      (item) =>
        item.name &&
        Number.isInteger(item.level) &&
        item.level >= 1 &&
        item.level <= 5
    );
}

// Get logged-in student's profile
router.get("/me", authenticate, authorize("student"), async (req, res, next) => {
  try {
    const student = await Student.findById(req.studentId);

    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    res.json({
      ...student.toObject(),
      skills: studentSkillObjects(student.skills, student.skillLevels)
    });
  } catch (error) {
    next(error);
  }
});

// Update logged-in student's profile
router.put("/me", authenticate, authorize("student"), async (req, res, next) => {
  try {
    const allowed = [
      "name",
      "college",
      "course",
      "year",
      "branch",
      "interests",
      "bio",
      "availableDurationWeeks"
    ];

    const update = {};

    allowed.forEach((key) => {
      if (req.body[key] !== undefined) {
        update[key] = req.body[key];
      }
    });

    const existingStudent = await Student.findById(req.studentId);

    if (!existingStudent) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    if (req.body.skillLevels !== undefined) {
      const levels = normalizeSkillLevels(req.body.skillLevels);
      update.skillLevels = levels;
      update.skills = levels.map((item) => item.name).join(", ");
    } else if (req.body.skills !== undefined) {
      const skillNames = splitList(req.body.skills);
      update.skills = skillNames.join(", ");

      update.skillLevels = (existingStudent.skillLevels || []).filter(
        (item) =>
          skillNames.some(
            (name) => name.toLowerCase() === item.name.toLowerCase()
          )
      );
    }

    const student = await Student.findByIdAndUpdate(
      req.studentId,
      update,
      { new: true, runValidators: true }
    );

    res.json({
      ...student.toObject(),
      skills: studentSkillObjects(student.skills, student.skillLevels)
    });
  } catch (error) {
    next(error);
  }
});

// Add or update a skill with proficiency level
router.post("/me/skills", authenticate, authorize("student"), async (req, res, next) => {
  try {
    const skill = String(req.body.skill || "").trim();
    const level = Number(req.body.level);

    if (!skill) {
      return res.status(400).json({ message: "Skill name is required" });
    }

    if (!Number.isInteger(level) || level < 1 || level > 5) {
      return res.status(400).json({
        message: "Skill level must be an integer between 1 and 5"
      });
    }

    const student = await Student.findById(req.studentId);

    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    const levels = student.skillLevels || [];
    const existing = levels.find(
      (item) => item.name.toLowerCase() === skill.toLowerCase()
    );

    if (existing) {
      existing.level = level;
    } else {
      levels.push({ name: skill, level });
    }

    student.skillLevels = levels;

    const names = splitList(student.skills);
    if (!names.some((name) => name.toLowerCase() === skill.toLowerCase())) {
      names.push(skill);
    }

    student.skills = names.join(", ");
    await student.save();

    res.json({
      ...student.toObject(),
      skills: studentSkillObjects(student.skills, student.skillLevels)
    });
  } catch (error) {
    next(error);
  }
});

// Delete a skill
router.delete("/me/skills/:skill", authenticate, authorize("student"), async (req, res, next) => {
  try {
    const skill = decodeURIComponent(req.params.skill).trim();
    const student = await Student.findById(req.studentId);

    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    student.skills = splitList(student.skills)
      .filter((name) => name.toLowerCase() !== skill.toLowerCase())
      .join(", ");

    student.skillLevels = (student.skillLevels || []).filter(
      (item) => item.name.toLowerCase() !== skill.toLowerCase()
    );

    await student.save();

    res.json({
      ...student.toObject(),
      skills: studentSkillObjects(student.skills, student.skillLevels)
    });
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

    res.json(
      rows.map((student) => ({
        ...student.toObject(),
        skills: studentSkillObjects(student.skills, student.skillLevels),
        status: student.user?.isActive === false ? "Blocked" : "Active"
      }))
    );
  } catch (error) {
    next(error);
  }
});

// Admin: Update a student's profile and linked account
router.put("/:id", authenticate, authorize("admin"), async (req, res, next) => {
  try {
    const allowed = [
      "name",
      "email",
      "college",
      "course",
      "year",
      "branch",
      "skills",
      "skillLevels",
      "interests",
      "bio",
      "availableDurationWeeks",
      "status"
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
      const skillNames = splitList(update.skills);
      update.skills = skillNames.join(", ");

      if (update.skillLevels !== undefined) {
        const levels = normalizeSkillLevels(update.skillLevels);
        update.skillLevels = levels.filter((item) =>
          skillNames.some(
            (name) => name.toLowerCase() === item.name.toLowerCase()
          )
        );
      } else {
        update.skillLevels = (student.skillLevels || []).filter((item) =>
          skillNames.some(
            (name) => name.toLowerCase() === item.name.toLowerCase()
          )
        );
      }
    } else if (update.skillLevels !== undefined) {
      const levels = normalizeSkillLevels(update.skillLevels);
      update.skillLevels = levels;
      update.skills = levels.map((item) => item.name).join(", ");
    }

    if (update.interests !== undefined) {
      update.interests = splitList(update.interests).join(", ");
    }

    // Update linked login account email.
    if (update.email !== undefined) {
      const email = String(update.email).trim().toLowerCase();

      if (!email) {
        return res.status(400).json({ message: "Email cannot be empty" });
      }

      if (student.user) {
        await User.findByIdAndUpdate(student.user, { email });
      }

      delete update.email;
    }

    // Update linked login account status.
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
      skills: studentSkillObjects(
        updatedStudent.skills,
        updatedStudent.skillLevels
      ),
      status: updatedStudent.user?.isActive === false ? "Blocked" : "Active"
    });
  } catch (error) {
    next(error);
  }
});

// Admin: Permanently delete a student and associated records
router.delete("/:id", authenticate, authorize("admin"), async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    await Application.deleteMany({ student: student._id });
    await Student.findByIdAndDelete(student._id);

    if (student.user) {
      await User.findByIdAndDelete(student.user);
    }

    res.json({
      message: "Student and associated account deleted successfully"
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
