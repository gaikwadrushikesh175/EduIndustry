
const mongoose = require("mongoose");

const teamSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Project",
    required: true,
    unique: true
  },
  leader: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student"
  }],
  mentor: {
    type: String,
    trim: true,
    default: "",
    maxlength: 120
  },
  status: {
    type: String,
    enum: ["Active", "Pending", "Completed"],
    default: "Pending"
  }
}, { timestamps: true });

teamSchema.path("members").validate(function (members) {
  const ids = members.map(id => String(id));
  return ids.length > 0 && new Set(ids).size === ids.length;
}, "Team members must be non-empty and unique.");

teamSchema.pre("validate", function () {
  if (
    this.leader &&
    !this.members.some(member => String(member) === String(this.leader))
  ) {
    this.invalidate("leader", "Team leader must be a team member.");
  }
});

module.exports = mongoose.model("Team", teamSchema);
