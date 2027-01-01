
const router = require("express").Router();
const { authenticate, authorize } = require("../middleware/auth");
const Student = require("../models/Student");
const { studentSkillObjects, splitList } = require("../utils/format");

function normalizeSkillLevels(value) {
  if (!Array.isArray(value)) return [];

  return value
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
    const s = await Student.findById(req.studentId);

    if (!s) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    res.json({
      ...s.toObject(),
      skills: studentSkillObjects(s.skills, s.skillLevels)
    });
  } catch (e) {
    next(e);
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

    if (req.body.skillLevels !== undefined) {
      const levels = normalizeSkillLevels(req.body.skillLevels);

      update.skillLevels = levels;
      update.skills = levels.map((item) => item.name).join(", ");
    } else if (req.body.skills !== undefined) {
  const skillNames = splitList(req.body.skills);

  update.skills = skillNames.join(", ");

  const existingStudent = await Student.findById(req.studentId);

  if (!existingStudent) {
    return res.status(404).json({ message: "Student profile not found" });
  }

  update.skillLevels = (existingStudent.skillLevels || []).filter(
    (item) =>
      skillNames.some(
        (name) => name.toLowerCase() === item.name.toLowerCase()
      )
  );
}

    const s = await Student.findByIdAndUpdate(
      req.studentId,
      update,
      { new: true, runValidators: true }
    );

    if (!s) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    res.json({
      ...s.toObject(),
      skills: studentSkillObjects(s.skills, s.skillLevels)
    });
  } catch (e) {
    next(e);
  }
});

// Add a skill with proficiency level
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

    const s = await Student.findById(req.studentId);

    if (!s) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    const levels = s.skillLevels || [];
    const existing = levels.find(
      (item) => item.name.toLowerCase() === skill.toLowerCase()
    );

    if (existing) {
      existing.level = level;
    } else {
      levels.push({ name: skill, level });
    }

    s.skillLevels = levels;

    const names = splitList(s.skills);
    if (!names.some((name) => name.toLowerCase() === skill.toLowerCase())) {
      names.push(skill);
    }

    s.skills = names.join(", ");

    await s.save();

    res.json({
      ...s.toObject(),
      skills: studentSkillObjects(s.skills, s.skillLevels)
    });
  } catch (e) {
    next(e);
  }
});

// Delete a skill
router.delete("/me/skills/:skill", authenticate, authorize("student"), async (req, res, next) => {
  try {
    const skill = decodeURIComponent(req.params.skill).trim();
    const s = await Student.findById(req.studentId);

    if (!s) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    s.skills = splitList(s.skills)
      .filter((name) => name.toLowerCase() !== skill.toLowerCase())
      .join(", ");

    s.skillLevels = (s.skillLevels || []).filter(
      (item) => item.name.toLowerCase() !== skill.toLowerCase()
    );

    await s.save();

    res.json({
      ...s.toObject(),
      skills: studentSkillObjects(s.skills, s.skillLevels)
    });
  } catch (e) {
    next(e);
  }
});

// Admin students endpoint
router.get("/", authenticate, authorize("admin"), async (req, res, next) => {
  try {
    const rows = await Student.find()
      .populate("user", "email isActive")
      .sort({ createdAt: -1 });

    res.json(
      rows.map((s) => ({
        ...s.toObject(),
        skills: studentSkillObjects(s.skills, s.skillLevels),
        status: s.user?.isActive === false ? "Blocked" : "Active"
      }))
    );
  } catch (e) {
    next(e);
  }
});

module.exports = router;
