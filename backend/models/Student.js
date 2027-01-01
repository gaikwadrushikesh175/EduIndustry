
const mongoose = require("mongoose");

const skillLevelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  level: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  }
}, { _id: false });

const studentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    unique: true,
    sparse: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  college: { type: String, default: "" },
  course: { type: String, default: "" },
  year: { type: String, default: "" },
  branch: { type: String, default: "" },

  // Existing skills field retained for compatibility
  skills: { type: String, default: "" },

  // New field storing actual student proficiency levels
  skillLevels: {
    type: [skillLevelSchema],
    default: []
  },

  interests: { type: String, default: "" },
  bio: { type: String, default: "" },
  availableDurationWeeks: {
    type: Number,
    default: 8,
    min: 1,
    max: 104
  }
}, { timestamps: true });

module.exports = mongoose.model("Student", studentSchema);
