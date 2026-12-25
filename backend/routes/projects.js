
const router = require("express").Router();
const mongoose = require("mongoose");

const { authenticate, authorize } = require("../middleware/auth");
const Project = require("../models/Project");
const Application = require("../models/Application");
const ProjectProgress = require("../models/ProjectProgress");
const { projectForAdmin } = require("../utils/format");

const FIELDS = [
  "title",
  "description",
  "skills",
  "duration",
  "projectType",
  "students",
  "deadline",
  "status",
  "category",
  "difficulty",
  "tags"
];

function pick(body) {
  const out = {};

  FIELDS.forEach((key) => {
    if (body[key] !== undefined) {
      out[key] = Array.isArray(body[key])
        ? body[key].join(", ")
        : body[key];
    }
  });

  return out;
}

function validId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid project ID" });
  }

  next();
}

const esc = (s) =>
  String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Public project routes
router.get("/public", async (req, res, next) => {
  try {
    const projects = await Project.find({ status: "Active" })
      .populate("company", "companyName")
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (error) {
    next(error);
  }
});

router.get("/public/:id", validId, async (req, res, next) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      status: "Active"
    }).populate("company", "companyName");

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json(project);
  } catch (error) {
    next(error);
  }
});

// All routes below require authentication
router.use(authenticate);

// Company's own projects
router.get("/mine", authorize("company"), async (req, res, next) => {
  try {
    const projects = await Project.find({ company: req.companyId })
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (error) {
    next(error);
  }
});

// Admin sees all projects; company sees only its own
router.get("/", async (req, res, next) => {
  try {
    if (req.user.role === "admin") {
      const projects = await Project.find()
        .populate("company", "companyName")
        .sort({ createdAt: -1 });

      return res.json(projects.map(projectForAdmin));
    }

    if (req.user.role !== "company") {
      return res.status(403).json({
        message: "You do not have permission"
      });
    }

    const projects = await Project.find({
      company: req.companyId
    }).sort({ createdAt: -1 });

    res.json(projects);
  } catch (error) {
    next(error);
  }
});

// Company creates a project
router.post("/", authorize("company"), async (req, res, next) => {
  try {
    const project = await Project.create({
      ...pick(req.body),
      company: req.companyId
    });

    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
});

// Company views a project
router.get("/:id", authorize("company"), validId, async (req, res, next) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      company: req.companyId
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json(project);
  } catch (error) {
    next(error);
  }
});

// Admin can update any project; company can update only its own
router.put("/:id", validId, async (req, res, next) => {
  try {
    let project;

    if (req.user.role === "admin") {
      project = await Project.findByIdAndUpdate(
        req.params.id,
        pick(req.body),
        { new: true, runValidators: true }
      );
    } else if (req.user.role === "company") {
      project = await Project.findOneAndUpdate(
        {
          _id: req.params.id,
          company: req.companyId
        },
        pick(req.body),
        { new: true, runValidators: true }
      );
    } else {
      return res.status(403).json({
        message: "You do not have permission"
      });
    }

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json({
      message: "Project updated successfully"
    });
  } catch (error) {
    next(error);
  }
});

// Admin can delete any project; company can delete only its own
router.delete("/:id", validId, async (req, res, next) => {
  try {
    let project;

    if (req.user.role === "admin") {
      project = await Project.findByIdAndDelete(req.params.id);
    } else if (req.user.role === "company") {
      project = await Project.findOneAndDelete({
        _id: req.params.id,
        company: req.companyId
      });
    } else {
      return res.status(403).json({
        message: "You do not have permission"
      });
    }

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    await Promise.all([
      Application.deleteMany({ project: project._id }),
      ProjectProgress.deleteOne({ project: project._id })
    ]);

    res.json({
      message: "Project deleted successfully"
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
