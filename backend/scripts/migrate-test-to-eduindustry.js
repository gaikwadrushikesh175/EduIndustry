
require("dotenv").config();
const mongoose = require("mongoose");

async function migrate() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const targetDb = mongoose.connection.db;
    const sourceDb = mongoose.connection.useDb("test").db;

    const sourceUsers = sourceDb.collection("users");
    const sourceCompanies = sourceDb.collection("companies");
    const sourceProjects = sourceDb.collection("projects");

    const targetUsers = targetDb.collection("users");
    const targetCompanies = targetDb.collection("companies");
    const targetProjects = targetDb.collection("projects");

    // Read source data
    const companies = await sourceCompanies.find({}).toArray();
    const projects = await sourceProjects.find({}).toArray();

    const companyUserIds = [
      ...new Map(
        companies.map(c => [String(c.user), c.user])
      ).values()
    ];

    const users = await sourceUsers.find({
      _id: { $in: companyUserIds }
    }).toArray();

    // Validate source relationships
    const userIds = new Set(users.map(u => String(u._id)));
    const companyIds = new Set(companies.map(c => String(c._id)));

    if (users.length !== companyUserIds.length) {
      throw new Error("Some company users are missing in source database.");
    }

    if (companies.some(c => !userIds.has(String(c.user)))) {
      throw new Error("Invalid company-to-user reference.");
    }

    if (projects.some(p => !companyIds.has(String(p.company)))) {
      throw new Error("Some projects reference missing companies.");
    }

    // Check destination for duplicate IDs
    for (const [name, collection, documents] of [
      ["Users", targetUsers, users],
      ["Companies", targetCompanies, companies],
      ["Projects", targetProjects, projects]
    ]) {
      const ids = documents.map(d => d._id);
      const conflicts = await collection.countDocuments({
        _id: { $in: ids }
      });

      if (conflicts > 0) {
        throw new Error(`${name}: ${conflicts} duplicate IDs found.`);
      }
    }

    // Check unique email constraint
    const emails = users.map(u => u.email);

    const emailConflicts = await targetUsers.countDocuments({
      email: { $in: emails }
    });

    if (emailConflicts > 0) {
      throw new Error("Duplicate user email found in destination.");
    }

    // Copy all records in one transaction
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        if (users.length) {
          await targetUsers.insertMany(users, { session });
        }

        if (companies.length) {
          await targetCompanies.insertMany(companies, { session });
        }

        if (projects.length) {
          await targetProjects.insertMany(projects, { session });
        }
      });
    } finally {
      await session.endSession();
    }

    // Verify destination
    console.log("\n--- MIGRATION SUCCESSFUL ---");
    console.log("Users migrated:", await targetUsers.countDocuments());
    console.log("Companies migrated:", await targetCompanies.countDocuments());
    console.log("Projects migrated:", await targetProjects.countDocuments());

    console.log("\nAll original records preserved.");
    console.log("Source database test remains untouched.");

  } catch (error) {
    console.error("\nMIGRATION FAILED:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

migrate();
