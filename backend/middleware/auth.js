const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Company = require("../models/Company");
const Student = require("../models/Student");

async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) return res.status(401).json({ message: "Authentication required" });
    let payload;
    try { payload = jwt.verify(header.slice(7), process.env.JWT_SECRET); }
    catch { return res.status(401).json({ message: "Invalid or expired token" }); }
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ message: "Account no longer exists" });
    if (!user.isActive) return res.status(403).json({ message: "This account has been deactivated" });
    req.user = { id: user._id, email: user.email, role: user.role };
    if (user.role === "company") {
      const profile = await Company.findOne({ user: user._id });
      if (!profile) return res.status(403).json({ message: "Company profile is missing" });
      req.companyId = profile._id;
    }
    if (user.role === "student") {
      const profile = await Student.findOne({ user: user._id });
      if (!profile) return res.status(403).json({ message: "Student profile is missing" });
      req.studentId = profile._id;
    }
    next();
  } catch (err) { next(err); }
}
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ message: "You do not have permission" });
    next();
  };
}
module.exports = { authenticate, authorize };
