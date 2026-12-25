
const router = require("express").Router();
const mongoose = require("mongoose");

const { authenticate, authorize } = require("../middleware/auth");
const Team = require("../models/Team");
const Project = require("../models/Project");
const Student = require("../models/Student");
const Application = require("../models/Application");

router.use(authenticate, authorize("admin"));

const STATUSES = ["Active", "Pending", "Completed"];

function validId(id) {
    return mongoose.isValidObjectId(id);
}

async function validateTeamData(projectId, memberIds, leaderId) {
    if (!validId(projectId)) {
        throw new Error("Please select a valid project.");
    }

    if (!Array.isArray(memberIds) || memberIds.length === 0) {
        throw new Error("At least one team member is required.");
    }

    const ids = memberIds.map(String);

    if (new Set(ids).size !== ids.length) {
        throw new Error("Duplicate team members are not allowed.");
    }

    if (!validId(leaderId) || !ids.includes(String(leaderId))) {
        throw new Error("Team leader must be one of the selected members.");
    }

    const project = await Project.findById(projectId);

    if (!project) {
        throw new Error("Project not found.");
    }

    if (project.status !== "Active") {
        throw new Error("Teams can only be created for active projects.");
    }

    if (memberIds.length > project.students) {
        throw new Error(
            `This project allows a maximum of ${project.students} students.`
        );
    }

    const students = await Student.find({
        _id: { $in: memberIds }
    }).populate("user", "isActive");

    if (students.length !== memberIds.length) {
        throw new Error("One or more selected students do not exist.");
    }

    const blockedStudent = students.find(
        student => student.user && student.user.isActive === false
    );

    if (blockedStudent) {
        throw new Error(
            `${blockedStudent.name} is blocked and cannot join a team.`
        );
    }

    const acceptedIds = await Application.distinct("student", {
        project: projectId,
        student: { $in: memberIds },
        status: "Accepted"
    });

    const acceptedSet = new Set(acceptedIds.map(String));

    const invalidStudents = students.filter(
        student => !acceptedSet.has(String(student._id))
    );

    if (invalidStudents.length > 0) {
        throw new Error(
            "Every team member must have an accepted application for this project."
        );
    }

    return project;
}

async function loadTeam(id) {
    return Team.findById(id)
        .populate("project", "title status")
        .populate("leader", "name email")
        .populate("members", "name email");
}

function formatTeam(team) {
    return {
        id: String(team._id),
        name: team.name,
        projectId: team.project?._id
            ? String(team.project._id)
            : "",
        project: team.project?.title || "Project unavailable",
        leaderId: team.leader?._id
            ? String(team.leader._id)
            : "",
        leader: team.leader?.name || "Not assigned",
        members: team.members?.length || 0,
        memberIds: (team.members || []).map(member =>
            String(member._id)
        ),
        memberNames: (team.members || []).map(member =>
            member.name
        ),
        mentor: team.mentor || "",
        status: team.status,
        createdAt: team.createdAt,
        updatedAt: team.updatedAt
    };
}

// GET /api/teams/options
// Return active projects and students with accepted applications.
router.get("/options", async (req, res, next) => {
    try {
        const [projects, applications] = await Promise.all([
            Project.find({ status: "Active" })
                .select("title students")
                .sort({ createdAt: -1 }),

            Application.find({ status: "Accepted" })
                .populate("project", "title")
                .populate({
                    path: "student",
                    select: "name email",
                    populate: {
                        path: "user",
                        select: "isActive"
                    }
                })
        ]);

        const projectMap = new Map();

        projects.forEach(project => {
            projectMap.set(String(project._id), {
                id: String(project._id),
                title: project.title,
                maxStudents: project.students,
                acceptedStudents: []
            });
        });

        applications.forEach(application => {
            if (!application.project || !application.student) return;

            const projectId = String(application.project._id);
            const project = projectMap.get(projectId);
            const student = application.student;

            if (!project) return;

            if (student.user && student.user.isActive === false) return;

            project.acceptedStudents.push({
                id: String(student._id),
                name: student.name,
                email: student.email
            });
        });

        res.json({
            projects: Array.from(projectMap.values())
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/teams/managed
router.get("/managed", async (req, res, next) => {
    try {
        const teams = await Team.find()
            .populate("project", "title status")
            .populate("leader", "name email")
            .populate("members", "name email")
            .sort({ createdAt: -1 });

        res.json(teams.map(formatTeam));
    } catch (error) {
        next(error);
    }
});

// POST /api/teams
router.post("/", async (req, res, next) => {
    try {
        const {
            name,
            projectId,
            memberIds,
            leaderId,
            mentor,
            status
        } = req.body;

        if (!name || !name.trim() || name.trim().length > 120) {
            return res.status(400).json({
                message: "Please enter a valid team name (maximum 120 characters)."
            });
        }

        if (status && !STATUSES.includes(status)) {
            return res.status(400).json({
                message: "Invalid team status."
            });
        }

        if (mentor && mentor.trim().length > 120) {
            return res.status(400).json({
                message: "Mentor name cannot exceed 120 characters."
            });
        }

        await validateTeamData(projectId, memberIds, leaderId);

        const existingTeam = await Team.findOne({ project: projectId });

        if (existingTeam) {
            return res.status(409).json({
                message: "A team already exists for this project."
            });
        }

        const team = await Team.create({
            name: name.trim(),
            project: projectId,
            members: memberIds,
            leader: leaderId,
            mentor: mentor ? mentor.trim() : "",
            status: status || "Pending"
        });

        const savedTeam = await loadTeam(team._id);

        res.status(201).json({
            message: "Team created successfully.",
            team: formatTeam(savedTeam)
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "A team already exists for this project."
            });
        }

        if (
            error.message.includes("Please select") ||
            error.message.includes("At least") ||
            error.message.includes("Duplicate") ||
            error.message.includes("Team leader") ||
            error.message.includes("Project") ||
            error.message.includes("project allows") ||
            error.message.includes("selected students") ||
            error.message.includes("blocked") ||
            error.message.includes("accepted application")
        ) {
            return res.status(400).json({
                message: error.message
            });
        }

        next(error);
    }
});

// PUT /api/teams/:id
router.put("/:id", async (req, res, next) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid team ID."
            });
        }

        const team = await Team.findById(req.params.id);

        if (!team) {
            return res.status(404).json({
                message: "Team not found."
            });
        }

        const {
            name,
            projectId,
            memberIds,
            leaderId,
            mentor,
            status
        } = req.body;

        if (name !== undefined) {
            if (
                typeof name !== "string" ||
                !name.trim() ||
                name.trim().length > 120
            ) {
                return res.status(400).json({
                    message: "Please enter a valid team name."
                });
            }

            team.name = name.trim();
        }

        if (mentor !== undefined) {
            if (typeof mentor !== "string" || mentor.trim().length > 120) {
                return res.status(400).json({
                    message: "Please enter a valid mentor name."
                });
            }

            team.mentor = mentor.trim();
        }

        if (status !== undefined) {
            if (!STATUSES.includes(status)) {
                return res.status(400).json({
                    message: "Invalid team status."
                });
            }

            team.status = status;
        }

        const membershipChanged =
            projectId !== undefined ||
            memberIds !== undefined ||
            leaderId !== undefined;

        if (membershipChanged) {
            const nextProjectId = projectId || String(team.project);
            const nextMemberIds = memberIds || team.members.map(String);
            const nextLeaderId = leaderId || String(team.leader);

            await validateTeamData(
                nextProjectId,
                nextMemberIds,
                nextLeaderId
            );

            if (String(team.project) !== String(nextProjectId)) {
                const existingTeam = await Team.findOne({
                    project: nextProjectId,
                    _id: { $ne: team._id }
                });

                if (existingTeam) {
                    return res.status(409).json({
                        message: "A team already exists for this project."
                    });
                }
            }

            team.project = nextProjectId;
            team.members = nextMemberIds;
            team.leader = nextLeaderId;
        }

        await team.save();

        const updatedTeam = await loadTeam(team._id);

        res.json({
            message: "Team updated successfully.",
            team: formatTeam(updatedTeam)
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "A team already exists for this project."
            });
        }

        if (
            error.message.includes("Please select") ||
            error.message.includes("At least") ||
            error.message.includes("Duplicate") ||
            error.message.includes("Team leader") ||
            error.message.includes("Project") ||
            error.message.includes("project allows") ||
            error.message.includes("selected students") ||
            error.message.includes("blocked") ||
            error.message.includes("accepted application")
        ) {
            return res.status(400).json({
                message: error.message
            });
        }

        next(error);
    }
});

// DELETE /api/teams/:id
router.delete("/:id", async (req, res, next) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid team ID."
            });
        }

        const team = await Team.findByIdAndDelete(req.params.id);

        if (!team) {
            return res.status(404).json({
                message: "Team not found."
            });
        }

        res.json({
            message: "Team deleted successfully."
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
