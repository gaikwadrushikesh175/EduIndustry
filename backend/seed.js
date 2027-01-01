
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

(async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("Set MONGO_URI in backend/.env");
    }

    if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 12) {
      throw new Error("Set ADMIN_PASSWORD to at least 12 characters");
    }

    await mongoose.connect(process.env.MONGO_URI);

    const email = (process.env.ADMIN_EMAIL || "admin@eduindustry.com")
      .trim()
      .toLowerCase();

    const hashedPassword = await bcrypt.hash(
      process.env.ADMIN_PASSWORD,
      12
    );

    const admin = await User.findOneAndUpdate(
      { email },
      {
        $set: {
          password: hashedPassword,
          role: "admin"
        }
      },
      { new: true }
    );

    if (admin) {
      console.log("Admin password updated successfully.");
    } else {
      await User.create({
        email,
        password: hashedPassword,
        role: "admin"
      });

      console.log("Admin account created successfully.");
    }

  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
})();
