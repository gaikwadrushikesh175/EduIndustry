
const express = require("express");
const cors = require("cors");

const students = require("./data/students");
const companies = require("./data/companies");
const projects = require("./data/projects");
const teamStudents = require("./data/teamStudents");
const faculty = require("./data/faculty");
const projectProgress = require("./data/projectProgress");

const { generateRecommendations } = require("./services/matchingEngine");
const generateTeam = require("./services/teamFormation");
const matchFaculty = require("./services/facultyMatching");
const generateAdminAnalytics = require("./services/adminAnalytics");
const generateProgressReport = require("./services/progressTracker");

const app = express();

// ===============================
// MIDDLEWARE
// ===============================

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

// ===============================
// AI RECOMMENDATIONS
// ===============================

const allRecommendations = students.flatMap(student => {
    const recommendations = generateRecommendations(student, projects);

    return recommendations.map(recommendation => ({
        ...recommendation,
        studentId: student.id,
        studentName: student.name
    }));
});

const rahulRecommendations = generateRecommendations(
    students[0],
    projects
);

const selectedProject = rahulRecommendations[0];

// ===============================
// AI TEAM AND FACULTY MATCHING
// ===============================

let teamResult = null;
let facultyRecommendations = [];

if (selectedProject) {
    teamResult = generateTeam(selectedProject, teamStudents, 3);
    facultyRecommendations = matchFaculty(selectedProject, faculty);
}

// ===============================
// ANALYTICS AND PROGRESS
// ===============================

const analytics = generateAdminAnalytics(
    teamStudents,
    projects,
    faculty,
    allRecommendations
);

const progressReport = generateProgressReport(projectProgress);

// ===============================
// HOME API
// ===============================

app.get("/", (req, res) => {
    res.json({
        message: "AI Matching Engine API is running!",
        status: "success"
    });
});

// ===============================
// STUDENTS API
// ===============================

app.get("/api/students", (req, res) => {
    const formattedStudents = students.map(student => ({
        ...student,
        email: student.email || "",
        status: student.status || "Active"
    }));

    res.status(200).json(formattedStudents);
});

// ===============================
// COMPANIES API
// ===============================

app.get("/api/companies", (req, res) => {
    console.log("Companies API requested");

    res.status(200).json(companies);
});

// ===============================
// PROJECTS API
// ===============================

app.get("/api/projects", (req, res) => {
    const formattedProjects = projects.map(project => ({
        id: project.id,
        name: project.title,
        company: project.company || "Not Assigned",
        skills: project.requiredSkills
            .map(skill => skill.name)
            .join(", "),
        duration: `${project.durationWeeks} Weeks`,
        difficulty: project.difficulty || "Intermediate",
        status: project.status || "Active",
        category: project.category,
        tags: project.tags,
        requiredSkills: project.requiredSkills
    }));

    res.status(200).json(formattedProjects);
});

// ===============================
// TEMPORARY ROUTE CHECK
// ===============================

app.get("/__debug", (req, res) => {
    res.json({
        serverFile: __filename,
        registeredRoutes: [
            "/",
            "/api/students",
            "/api/companies",
            "/api/dashboard",
            "/api/recommendations",
            "/api/teams",
            "/api/faculty-matching",
            "/api/progress"
        ]
    });
});

// ===============================
// DASHBOARD API
// ===============================

app.get("/api/dashboard", (req, res) => {
    res.json({
        totalStudents: analytics.totalStudents,
        totalProjects: analytics.totalProjects,
        totalFaculty: analytics.totalFaculty,
        totalRecommendations: analytics.totalRecommendations,
        averageMatchScore: analytics.averageMatchScore,
        difficultyDistribution: analytics.difficultyDistribution,
        progress: progressReport
    });
});

// ===============================
// RECOMMENDATIONS API
// ===============================

app.get("/api/recommendations", (req, res) => {
    res.json(allRecommendations);
});

// ===============================
// AI TEAM FORMATION API
// ===============================

app.get("/api/teams", (req, res) => {
    if (!teamResult || !selectedProject) {
        return res.status(404).json({
            message: "No AI-generated team available."
        });
    }

    res.json({
        project: {
            id: selectedProject.id,
            title: selectedProject.title,
            category: selectedProject.category
        },
        team: teamResult.team,
        coveredSkills: teamResult.coveredSkills,
        missingSkills: teamResult.missingSkills,
        coveragePercentage: teamResult.coveragePercentage
    });
});

// ===============================
// FACULTY MATCHING API
// ===============================

app.get("/api/faculty-matching", (req, res) => {
    res.json(facultyRecommendations);
});

// ===============================
// PROGRESS API
// ===============================

app.get("/api/progress", (req, res) => {
    res.json({
        summary: progressReport,
        projects: projectProgress
    });
});

// ===============================
// START SERVER
// ===============================

const PORT = 5000;

app.listen(PORT, () => {
    console.log("----------------------------------");
    console.log("AI Matching Engine API running!");
    console.log("Loaded file:", __filename);
    console.log(`Server: http://localhost:${PORT}`);
    console.log(`Total Students: ${students.length}`);
    console.log(`Total Companies: ${companies.length}`);
    console.log(`Selected Project: ${selectedProject?.title || "None"}`);
    console.log("----------------------------------");
});
