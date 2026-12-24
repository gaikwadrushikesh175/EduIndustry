
const express = require("express");
const cors = require("cors");

const students = require("./data/students");
const companies = require("./data/companies");
const projects = require("./data/projects");
const teamStudents = require("./data/teamStudents");
const faculty = require("./data/faculty");
const projectProgress = require("./data/projectProgress");

const {
    generateRecommendations,
    calculateRecommendation
} = require("./services/matchingEngine");

const generateTeam = require("./services/teamFormation");
const { generateMultipleTeams } = require("./services/teamFormation");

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
            "/api/projects",
            "/api/dashboard",
            "/api/recommendations",
            "/api/company-recommendations",
            "/api/company-teams",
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
// COMPANY PROJECT RECOMMENDATIONS API
// ===============================

app.post("/api/company-recommendations", (req, res) => {
    try {
        const companyProject = req.body;

        if (
            !companyProject ||
            !companyProject.title ||
            !companyProject.skills
        ) {
            return res.status(400).json({
                message: "Project title and required skills are necessary."
            });
        }

        const requiredSkills = companyProject.skills
            .split(",")
            .map(skill => skill.trim())
            .filter(Boolean)
            .map(skill => ({
                name: skill,
                weight: 3,
                requiredLevel: 2
            }));

        if (requiredSkills.length === 0) {
            return res.status(400).json({
                message: "Please provide at least one valid skill."
            });
        }

        const formattedProject = {
            id: companyProject.id || Date.now(),
            title: companyProject.title,
            category: companyProject.projectType || "General",
            tags: requiredSkills.map(skill => skill.name),
            durationWeeks: parseInt(companyProject.duration) || 8,
            requiredSkills
        };

        const recommendations = students.map(student => {
            const result = calculateRecommendation(
                student,
                formattedProject
            );

            return {
                studentId: student.id,
                studentName: student.name,
                email: student.email || "",
                college: student.college || "",
                skills: student.skills,
                ...result
            };
        });

        recommendations.sort(
            (a, b) => b.finalScore - a.finalScore
        );

        res.status(200).json({
            project: formattedProject,
            totalStudents: recommendations.length,
            recommendations
        });

    } catch (error) {
        console.error("Company recommendation error:", error);

        res.status(500).json({
            message: "Unable to generate company recommendations."
        });
    }
});

// ===============================
// COMPANY AI TEAM RECOMMENDATIONS API
// ===============================

app.post("/api/company-teams", (req, res) => {
    try {
        const companyProject = req.body;

        if (
            !companyProject ||
            !companyProject.title ||
            !companyProject.skills
        ) {
            return res.status(400).json({
                message: "Project title and required skills are necessary."
            });
        }

        const requiredSkills = companyProject.skills
            .split(",")
            .map(skill => skill.trim())
            .filter(Boolean)
            .map(skill => ({
                name: skill,
                weight: 3,
                requiredLevel: 2
            }));

        if (requiredSkills.length === 0) {
            return res.status(400).json({
                message: "Please provide valid project skills."
            });
        }

        const formattedProject = {
            id: companyProject.id || Date.now(),
            title: companyProject.title,
            category: companyProject.projectType || "General",
            tags: requiredSkills.map(skill => skill.name),
            durationWeeks: parseInt(companyProject.duration) || 8,
            requiredSkills
        };

        // Generate multiple alternative teams
        const results = generateMultipleTeams(
            formattedProject,
            teamStudents,
            3,
            3
        );

        // Format recommended teams
       
// Format recommended teams
const recommendedTeams = results.map((result, index) => ({
    teamId: index + 1,
    teamKey: result.teamKey,
    teamName: `${formattedProject.title} Team ${index + 1}`,
    members: result.team,
    totalMembers: result.team.length,
    coveredSkills: result.coveredSkills,
    missingSkills: result.missingSkills,
    skillCoverage: result.coveragePercentage,
    compatibilityScore: result.compatibilityScore,
    proficiencyScore: result.proficiencyScore,
    teamEfficiency: result.teamEfficiency
}));


        res.status(200).json({
            project: {
                id: formattedProject.id,
                title: formattedProject.title,
                category: formattedProject.category
            },
            totalTeams: recommendedTeams.length,
            teams: recommendedTeams
        });

    } catch (error) {
        console.error("Company team recommendation error:", error);

        res.status(500).json({
            message: "Unable to generate team recommendations."
        });
    }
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
