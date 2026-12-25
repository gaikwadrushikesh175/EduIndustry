const mongoose = require("mongoose");
const applicationSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  company: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  college: { type: String, default: "" },
  skills: { type: String, default: "" },
  coverLetter: { type: String, default: "" },
  status: { type: String, enum: ["Pending", "Shortlisted", "Accepted", "Rejected"], default: "Pending" }
}, { timestamps: true });
applicationSchema.index({ project: 1, student: 1 }, { unique: true });
module.exports = mongoose.model("Application", applicationSchema);
