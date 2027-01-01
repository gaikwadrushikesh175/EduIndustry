const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 160
  },
  description: {
    type: String,
    default: "",
    maxlength: 1000
  },
  weight: {
    type: Number,
    required: true,
    min: 1,
    max: 100
  },
  status: {
    type: String,
    enum: ["Pending", "In Progress", "Completed"],
    default: "Pending"
  }
}, { timestamps: true });

const projectProgressSchema = new mongoose.Schema({
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Project",
    required: true,
    unique: true
  },
  teamLeader: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    default: null
  },
  tasks: {
    type: [taskSchema],
    default: []
  }
}, { timestamps: true });

module.exports = mongoose.model("ProjectProgress", projectProgressSchema);