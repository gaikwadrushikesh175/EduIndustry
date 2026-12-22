const mongoose = require("mongoose");
const studentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true, sparse: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  college: { type: String, default: "" },
  course: { type: String, default: "" },
  year: { type: String, default: "" },
  branch: { type: String, default: "" },
  skills: { type: String, default: "" },
  interests: { type: String, default: "" },
  bio: { type: String, default: "" },
  availableDurationWeeks: { type: Number, default: 8, min: 1, max: 104 }
}, { timestamps: true });
module.exports = mongoose.model("Student", studentSchema);
