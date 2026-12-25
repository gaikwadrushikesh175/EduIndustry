
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Company",
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 160
  },
  description: {
    type: String,
    required: true,
    maxlength: 5000
  },
  skills: {
    type: String,
    required: true
  },
  duration: {
    type: String,
    required: true
  },
  projectType: {
    type: String,
    required: true
  },
  students: {
    type: Number,
    required: true,
    min: 1,
    max: 100
  },
  deadline: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ["Active", "Closed"],
    default: "Active"
  },
  category: {
    type: String,
    default: ""
  },
  difficulty: {
    level: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Intermediate"
    }
  },
  tags: [{
    type: String
  }]
}, {
  timestamps: true
});

projectSchema.index({ status: 1, deadline: 1, createdAt: -1 });

module.exports = mongoose.model("Project", projectSchema);
