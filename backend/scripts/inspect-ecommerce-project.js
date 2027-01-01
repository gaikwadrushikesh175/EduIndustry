require("dotenv").config();
const mongoose = require("mongoose");
const Project = require("../models/Project");

async function inspect() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const projects = await Project.find({
      title: /E-Commerce Web Application/i
    }).lean();

    console.log("\n--- E-COMMERCE PROJECT RECORDS ---");

    projects.forEach((p) => {
      console.log({
        id: String(p._id),
        title: p.title,
        skills: p.skills,
        tags: p.tags,
        category: p.category,
        projectType: p.projectType,
        status: p.status
      });
    });

    console.log("\nTotal matching projects:", projects.length);
  } catch (error) {
    console.error(error.message);
  } finally {
    await mongoose.disconnect();
  }
}

inspect();
