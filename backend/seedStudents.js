
require("dotenv").config({ path: require("path").join(__dirname, ".env") });

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("./models/User");
const Student = require("./models/Student");

const demoStudents = [
  {
    name: "Priya Sharma",
    email: "demo.student01@eduindustry.test",
    college: "PICT Pune",
    course: "B.Tech",
    year: "Second Year",
    branch: "Computer Engineering",
    skills: "Python, Java, React, HTML, CSS",
    interests: "Web Development, AI",
    availableDurationWeeks: 8,
    isActive: true
  },
  {
    name: "Amit Deshmukh",
    email: "demo.student02@eduindustry.test",
    college: "COEP Pune",
    course: "B.Tech",
    year: "Third Year",
    branch: "Computer Engineering",
    skills: "JavaScript, Node.js, MongoDB, Express",
    interests: "Backend Development, Full Stack",
    availableDurationWeeks: 12,
    isActive: true
  },
  {
    name: "Sneha Patil",
    email: "demo.student03@eduindustry.test",
    college: "PICT Pune",
    course: "B.Tech",
    year: "Second Year",
    branch: "Information Technology",
    skills: "Python, Machine Learning, SQL, Data Analysis",
    interests: "AI, Data Science",
    availableDurationWeeks: 10,
    isActive: true
  },
  {
    name: "Rohan Kulkarni",
    email: "demo.student04@eduindustry.test",
    college: "VIT Pune",
    course: "B.Tech",
    year: "Third Year",
    branch: "Computer Engineering",
    skills: "C++, Java, DSA, SQL",
    interests: "Software Development, Problem Solving",
    availableDurationWeeks: 8,
    isActive: true
  },
  {
    name: "Neha Joshi",
    email: "demo.student05@eduindustry.test",
    college: "PICT Pune",
    course: "B.Tech",
    year: "Second Year",
    branch: "Electronics and Computer Engineering",
    skills: "HTML, CSS, JavaScript, React, Firebase",
    interests: "Frontend Development, UI Design",
    availableDurationWeeks: 6,
    isActive: true
  },
  {
    name: "Karan Shah",
    email: "demo.student06@eduindustry.test",
    college: "MIT Pune",
    course: "B.Tech",
    year: "Fourth Year",
    branch: "Computer Engineering",
    skills: "Python, Django, PostgreSQL, Docker",
    interests: "Backend Development, Cloud Computing",
    availableDurationWeeks: 12,
    isActive: false
  }
];

async function seedStudents() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from Backend/.env");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected.");

    const demoPassword = await bcrypt.hash("Demo@12345", 12);

    let created = 0;
    let skipped = 0;

    for (const data of demoStudents) {
      const email = data.email.toLowerCase();

      const existingStudent = await Student.findOne({ email });

      if (existingStudent) {
        console.log(`Skipped existing student: ${email}`);
        skipped++;
        continue;
      }

      let user = await User.findOne({ email });
      let newUserCreated = false;

      if (user && user.role !== "student") {
        console.log(`Skipped non-student account: ${email}`);
        skipped++;
        continue;
      }

      if (!user) {
        user = await User.create({
          email,
          password: demoPassword,
          role: "student",
          isActive: data.isActive
        });

        newUserCreated = true;
      }

      try {
        await Student.create({
          user: user._id,
          name: data.name,
          email,
          college: data.college,
          course: data.course,
          year: data.year,
          branch: data.branch,
          skills: data.skills,
          interests: data.interests,
          availableDurationWeeks: data.availableDurationWeeks
        });

        console.log(`Created: ${data.name}`);
        created++;
      } catch (error) {
        if (newUserCreated) {
          await User.findByIdAndDelete(user._id);
        }
        throw error;
      }
    }

    console.log("\nSeed completed.");
    console.log(`Created: ${created}`);
    console.log(`Skipped: ${skipped}`);
    console.log("Demo password for newly created accounts: Demo@12345");

  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedStudents();
