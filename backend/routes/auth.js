const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Company = require("../models/Company");
const Student = require("../models/Student");
const { authenticate } = require("../middleware/auth");

const tokenFor = (user) => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
const emailOk = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ""));
async function register(req, res, next, role) {
  let user;
  try {
    const { email, password } = req.body;
    if (!emailOk(email)) return res.status(400).json({ message: "Enter a valid email address" });
    if (typeof password !== "string" || password.length < 8) return res.status(400).json({ message: "Password must contain at least 8 characters" });
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ message: "Email already registered" });
    user = await User.create({ email: normalizedEmail, password: await bcrypt.hash(password, 12), role });
    let profile;
    if (role === "student") {
      const { name, fullName, college, course, year, branch, skills, interests } = req.body;
      if (!(name || fullName)) { await User.findByIdAndDelete(user._id); return res.status(400).json({ message: "Full name is required" }); }
      profile = await Student.create({ user: user._id, name: name || fullName, email: normalizedEmail, college, course, year, branch, skills: Array.isArray(skills) ? skills.join(", ") : skills, interests: Array.isArray(interests) ? interests.join(", ") : interests });
    } else {
      const { companyName, name, industry, website, description, location, phone } = req.body;
      if (!(companyName || name) || !industry) { await User.findByIdAndDelete(user._id); return res.status(400).json({ message: "Company name and industry are required" }); }
      profile = await Company.create({ user: user._id, companyName: companyName || name, industry, website, description, location, phone });
    }
    return res.status(201).json({ token: tokenFor(user), role, user: { id: user._id, email: user.email, role }, profile });
  } catch (err) {
    if (user) {
      await Promise.all([User.findByIdAndDelete(user._id), Student.deleteOne({ user: user._id }), Company.deleteOne({ user: user._id })]).catch(() => { });
    }
    if (err.code === 11000) { err.status = 409; err.message = "Email already registered"; }
    if (err.name === "ValidationError") err.status = 400;
    next(err);
  }
}
router.post("/register", (req, res, next) => register(req, res, next, "company"));
router.post("/register/company", (req, res, next) => register(req, res, next, "company"));
router.post("/register/student", (req, res, next) => register(req, res, next, "student"));
router.post("/login", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();

    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await bcrypt.compare(String(req.body.password || ""), user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: "This account has been deactivated" });
    }

    if (req.body.role && req.body.role !== user.role) {
      return res.status(403).json({ message: `This is not a ${req.body.role} account` });
    }

    let fullName = '';

    if (user.role === 'student') {
      const student = await Student.findOne({ user: user._id });
      fullName = student?.name || '';
    }

    res.json({
      token: tokenFor(user),
      role: user.role,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        fullName
      }
    });

  } catch (err) {
    next(err);
  }
});
router.get("/me", authenticate, async (req, res, next) => {
  try {
    const profile = req.user.role === "student" ? await Student.findById(req.studentId)
      : req.user.role === "company" ? await Company.findById(req.companyId) : null;
    res.json({ user: req.user, email: req.user.email, role: req.user.role, profile });
  } catch (err) { next(err); }
});
module.exports = router;
