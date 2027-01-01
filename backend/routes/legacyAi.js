

// Compatibility endpoints used by the existing admin dashboard.
// Analytics, project progress and faculty data are based on MongoDB records.

const router = require("express").Router();

const { authenticate, authorize } = require("../middleware/auth");

const Student = require("../models/Student");
const Company = require("../models/Company");
const Project = require("../models/Project");
const Application = require("../models/Application");
const ProjectProgress = require("../models/ProjectProgress");
const Faculty = require("../models/Faculty");

const {
    splitList,
    studentSkillObjects,
    projectForAdmin
} = require("../utils/format");

const { getAiServices } = require("../services/aiBridge");

function toAiProject(p) {
    return {
        id: String(p._id),
        title: p.title,
        category: p.category || p.projectType,
        difficulty: p.difficulty || { level: "Intermediate" },
        tags: p.tags || [],
        durationWeeks: parseInt(p.duration, 10) || 8,
        requiredSkills: splitList(p.skills).map(name => ({
            name,
            weight: 3,
            requiredLevel: 2
        }))
    };
}

function toAiStudent(s) {
    return {
        id: String(s._id),
        name: s.name,
        skills: studentSkillObjects(s.skills, s.skillLevels).map(item => ({
            name: item.name,
            level: item.level
        })),
        interests: splitList(s.interests),
        availableDurationWeeks: s.availableDurationWeeks || 8
    };
}

// Convert MongoDB faculty records into the AI matching format.
function toAiFaculty(member) {
    return {
        id: String(member._id),
        name: member.name,
        expertise: splitList(member.expertise)
    };
}

// Build dashboard analytics and AI recommendations from MongoDB.
async function buildSnapshot() {
    const [
        students,
        companies,
        projects,
        facultyRecords
    ] = await Promise.all([
        Student.find().populate("user", "isActive"),
        Company.find().populate("user", "email isActive"),
        Project.find().populate("company", "companyName"),
        Faculty.find()
    ]);

    // Keep all registered students for the admin Students page.
    // Only active accounts should participate in AI operations.
    const activeStudents = students.filter(student =>
        !student.user || student.user.isActive !== false
    );

    const aiStudents = activeStudents.map(toAiStudent);

    // Keep all projects for dashboard, analytics and admin project pages.
    const aiProjects = projects.map(toAiProject);

    // Only Active projects should receive AI recommendations.
    const activeAiProjects = projects
        .filter(project => project.status === "Active")
        .map(toAiProject);

    // Use MongoDB faculty records instead of hardcoded faculty data.
    const facultyData = facultyRecords.map(toAiFaculty);

    const {
        generateRecommendations,
        generateAdminAnalytics,
        generateTeam
    } = getAiServices();

    // Generate recommendations only for active students and projects.
    const all = aiStudents.flatMap(student =>
        generateRecommendations(student, activeAiProjects).map(rec => ({
            ...rec,
            studentId: student.id,
            studentName: student.name
        }))
    );

    const analytics = generateAdminAnalytics(
        aiStudents,
        aiProjects,
        facultyData,
        all
    );

    return {
        students,
        activeStudents,
        companies,
        projects,
        aiStudents,
        aiProjects,
        activeAiProjects,
        facultyData,
        generateTeam,
        all,
        analytics
    };
}

// Calculate project progress using saved task weights.
function calculateProjectProgress(tasks) {
    if (!tasks || tasks.length === 0) return null;

    const totalWeight = tasks.reduce(
        (sum, task) => sum + task.weight,
        0
    );

    if (totalWeight === 0) return null;

    const completedWeight = tasks
        .filter(task => task.status === "Completed")
        .reduce((sum, task) => sum + task.weight, 0);

    return Number(((completedWeight / totalWeight) * 100).toFixed(2));
}

function getProjectProgressStatus(project, progress, tasks) {
    if (tasks.length > 0 && progress === 100) {
        return "Completed";
    }

    const deadline = project.deadline
        ? new Date(project.deadline)
        : null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (
        deadline &&
        !Number.isNaN(deadline.getTime()) &&
        deadline < today
    ) {
        return "Delayed";
    }

    if (tasks.length > 0) {
        return "In Progress";
    }

    return "Not tracked";
}

async function buildProgressSnapshot() {
    const projects = await Project.find().sort({ createdAt: -1 });

    const projectIds = projects.map(project => project._id);

    const [progressRecords, acceptedApplications] = await Promise.all([
        ProjectProgress.find({
            project: { $in: projectIds }
        }).populate("teamLeader", "name email"),

        projectIds.length
            ? Application.find({
                project: { $in: projectIds },
                status: "Accepted"
            }).populate("student", "name email")
            : []
    ]);

    const progressByProject = new Map(
        progressRecords.map(record => [
            String(record.project),
            record
        ])
    );

    const progressProjects = projects.map(project => {
        const progressRecord = progressByProject.get(
            String(project._id)
        );

        const tasks = progressRecord?.tasks || [];

        const progress = calculateProjectProgress(tasks);

        const status = getProjectProgressStatus(
            project,
            progress,
            tasks
        );

        const acceptedStudents = acceptedApplications
            .filter(application =>
                String(application.project) === String(project._id)
            )
            .filter(application => application.student)
            .map(application => ({
                id: String(application.student._id),
                name: application.student.name,
                email: application.student.email
            }));

        const leaderId = progressRecord?.teamLeader
            ? String(
                progressRecord.teamLeader._id ||
                progressRecord.teamLeader
            )
            : null;

        const teamLeader = acceptedStudents.find(
            student => student.id === leaderId
        );

        return {
            id: String(project._id),
            projectName: project.title,

            teamMembers: acceptedStudents,
            teamLeader: teamLeader?.name || "Not assigned",
            teamLeaderId: leaderId,

            tasks: tasks.map(task => ({
                id: String(task._id),
                title: task.title,
                description: task.description,
                weight: task.weight,
                status: task.status
            })),

            totalTasks: tasks.length,

            completedTasks: tasks.filter(
                task => task.status === "Completed"
            ).length,

            pendingTasks: tasks.filter(
                task => task.status !== "Completed"
            ).length,

            progress,
            trackingAvailable: tasks.length > 0,

            deadline: project.deadline || null,
            status,
            projectStatus: project.status
        };
    });

    const completedProjects = progressProjects.filter(
        project => project.status === "Completed"
    ).length;

    const ongoingProjects = progressProjects.filter(
        project => project.status === "In Progress"
    ).length;

    const delayedProjects = progressProjects.filter(
        project => project.status === "Delayed"
    ).length;

    const trackedProjects = progressProjects.filter(
        project => project.progress !== null
    );

    const averageProgress = trackedProjects.length
        ? Number((
            trackedProjects.reduce(
                (sum, project) => sum + project.progress,
                0
            ) / trackedProjects.length
        ).toFixed(2))
        : 0;

    return {
        summary: {
            totalProjects: projects.length,
            completedProjects,
            ongoingProjects,
            delayedProjects,
            averageProgress
        },
        projects: progressProjects
    };
}

// STUDENTS
router.get(
    "/students",
    authenticate,
    authorize("admin"),
    async (req, res, next) => {
        try {
            const { students } = await buildSnapshot();

            res.json(students.map(student => ({
                ...student.toObject(),
                skills: studentSkillObjects(student.skills, student.skillLevels),
                status: student.user?.isActive === false
                    ? "Blocked"
                    : "Active"
            })));
        } catch (error) {
            next(error);
        }
    }
);

// COMPANIES
router.get(
    "/companies",
    authenticate,
    authorize("admin"),
    async (req, res, next) => {
        try {
            const { companies, projects } = await buildSnapshot();

            res.json(companies.map(company => ({
                ...company.toObject(),
                name: company.companyName,
                email: company.user?.email || "",
                projects: projects.filter(project =>
                    String(project.company?._id) === String(company._id)
                ).length,
                status: company.user?.isActive === false
                    ? "Blocked"
                    : "Active"
            })));
        } catch (error) {
            next(error);
        }
    }
);

// PROJECTS
router.get(
    "/projects",
    authenticate,
    authorize("admin"),
    async (req, res, next) => {
        try {
            const { projects } = await buildSnapshot();
            res.json(projects.map(projectForAdmin));
        } catch (error) {
            next(error);
        }
    }
);

// DASHBOARD
router.get(
    "/dashboard",
    authenticate,
    authorize("admin"),
    async (req, res, next) => {
        try {
            const { analytics, students } = await buildSnapshot();
            const progress = await buildProgressSnapshot();

            res.json({
                ...analytics,
                totalStudents: students.length,
                progress: progress.summary
            });
        } catch (error) {
            next(error);
        }
    }
);

// RECOMMENDATIONS
router.get(
    "/recommendations",
    authenticate,
    authorize("admin"),
    async (req, res, next) => {
        try {
            const { all } = await buildSnapshot();
            res.json(all);
        } catch (error) {
            next(error);
        }
    }
);

// AI TEAM FORMATION
router.get(
    "/teams",
    authenticate,
    authorize("admin"),
    async (req, res, next) => {
        try {
            const {
                activeAiProjects,
                aiStudents,
                generateTeam
            } = await buildSnapshot();

            if (!activeAiProjects.length || !aiStudents.length) {
                return res.json({
                    project: null,
                    team: [],
                    coveredSkills: [],
                    missingSkills: [],
                    coveragePercentage: 0
                });
            }

            const result = generateTeam(
                activeAiProjects[0],
                aiStudents,
                3
            );

            res.json({
                project: {
                    id: activeAiProjects[0].id,
                    title: activeAiProjects[0].title,
                    category: activeAiProjects[0].category
                },
                team: result.team,
                coveredSkills: result.coveredSkills,
                missingSkills: result.missingSkills,
                coveragePercentage: result.coveragePercentage
            });
        } catch (error) {
            next(error);
        }
    }
);

// FACULTY MATCHING
router.get(
    "/faculty-matching",
    authenticate,
    authorize("admin"),
    async (req, res, next) => {
        try {
            const { aiProjects, facultyData } = await buildSnapshot();

            if (!aiProjects.length || !facultyData.length) {
                return res.json([]);
            }

            const recommendations = getAiServices().matchFaculty(
                aiProjects[0],
                facultyData
            );

            res.json(recommendations);
        } catch (error) {
            next(error);
        }
    }
);

// PROGRESS
router.get(
    "/progress",
    authenticate,
    authorize("admin"),
    async (req, res, next) => {
        try {
            const progress = await buildProgressSnapshot();
            res.json(progress);
        } catch (error) {
            next(error);
        }
    }
);

module.exports = router;

// Compatibility endpoints used by the existing admin dashboard.
// Analytics, project progress and faculty data are based on MongoDB records.
