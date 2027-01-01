require("dotenv").config();
const mongoose = require("mongoose");
const Student = require("../models/Student");

async function checkStudents() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const students = await Student.find(
      {},
      "name email skills skillLevels"
    ).lean();

    console.log("\n--- STUDENT SKILL LEVEL REPORT ---");

    students.forEach((student) => {
      console.log("\nStudent:", student.name);
      console.log("Skills:", student.skills);
      console.log("Saved proficiency levels:", student.skillLevels || []);
    });

    console.log("\nTotal students:", students.length);
  } catch (error) {
    console.error("Diagnostic error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

checkStudents();
