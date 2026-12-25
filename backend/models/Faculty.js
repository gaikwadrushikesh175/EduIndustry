const mongoose = require("mongoose");

const facultySchema = new mongoose.Schema(
  {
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
    department: {
      type: String,
      required: true,
      trim: true
    },
    expertise: {
      type: String,
      required: true,
      trim: true
    },
    projects: {
      type: Number,
      default: 0,
      min: 0
    },
    status: {
      type: String,
      enum: ["Available", "Busy"],
      default: "Available"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Faculty", facultySchema);