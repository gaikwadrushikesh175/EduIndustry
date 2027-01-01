
const router = require("express").Router();
const mongoose = require("mongoose");

const { authenticate, authorize } = require("../middleware/auth");
const Company = require("../models/Company");
const User = require("../models/User");
const Project = require("../models/Project");
const Application = require("../models/Application");
const ProjectProgress = require("../models/ProjectProgress");

router.use(authenticate, authorize("admin"));

// Get all companies
router.get("/", async (req, res, next) => {
  try {
    const companies = await Company.find()
      .populate("user", "email isActive")
      .sort({ createdAt: -1 });

    const counts = await Project.aggregate([
      {
        $group: {
          _id: "$company",
          count: { $sum: 1 }
        }
      }
    ]);

    const countMap = new Map(
      counts.map((x) => [String(x._id), x.count])
    );

    res.json(
      companies.map((c) => ({
        ...c.toObject(),
        name: c.companyName,
        email: c.user?.email || "",
        projects: countMap.get(String(c._id)) || 0,
        status: c.user?.isActive === false ? "Blocked" : "Active"
      }))
    );
  } catch (error) {
    next(error);
  }
});

// Update company details and account status
router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid company ID" });
    }

    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const user = await User.findById(company.user);

    if (!user) {
      return res.status(404).json({ message: "Company account not found" });
    }

    const { name, industry, email, status, website, location, description, phone } = req.body;

    if (name !== undefined) {
      if (!String(name).trim()) {
        return res.status(400).json({ message: "Company name is required" });
      }
      company.companyName = name.trim();
    }

    if (industry !== undefined) {
      if (!String(industry).trim()) {
        return res.status(400).json({ message: "Industry is required" });
      }
      company.industry = industry.trim();
    }

    if (email !== undefined) {
      const normalizedEmail = String(email).trim().toLowerCase();

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res.status(400).json({ message: "Enter a valid email address" });
      }

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id }
      });

      if (existingUser) {
        return res.status(409).json({ message: "Email is already in use" });
      }

      user.email = normalizedEmail;
    }

    if (status !== undefined) {
      if (!["Active", "Blocked"].includes(status)) {
        return res.status(400).json({ message: "Invalid company status" });
      }

      user.isActive = status === "Active";
    }

    if (website !== undefined) company.website = website;
    if (location !== undefined) company.location = location;
    if (description !== undefined) company.description = description;
    if (phone !== undefined) company.phone = phone;

    await Promise.all([company.save(), user.save()]);

    res.json({ message: "Company updated successfully" });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email is already in use" });
    }
    next(error);
  }
});

// Permanently delete company and related records
router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid company ID" });
    }

    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const projects = await Project.find(
      { company: company._id },
      "_id"
    );

    const projectIds = projects.map((project) => project._id);

    await Promise.all([
      Application.deleteMany({
        $or: [
          { company: company._id },
          { project: { $in: projectIds } }
        ]
      }),
      ProjectProgress.deleteMany({
        project: { $in: projectIds }
      })
    ]);

    await Project.deleteMany({ company: company._id });

    await Company.findByIdAndDelete(company._id);
    await User.findByIdAndDelete(company.user);

    res.json({
      message: "Company and related records deleted successfully"
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
