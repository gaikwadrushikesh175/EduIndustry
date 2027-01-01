const router = require("express").Router();
const mongoose = require("mongoose");

const { authenticate, authorize } = require("../middleware/auth");
const Project = require("../models/Project");
const Application = require("../models/Application");
const ProjectProgress = require("../models/ProjectProgress");

router.use(authenticate, authorize("admin"));

function calculateProgress(tasks) {
  if (!tasks || tasks.length === 0) return null;

  const totalWeight = tasks.reduce((sum, task) => sum + task.weight, 0);

  if (totalWeight === 0) return null;

  const completedWeight = tasks
    .filter(task => task.status === "Completed")
    .reduce((sum, task) => sum + task.weight, 0);

  return Number(((completedWeight / totalWeight) * 100).toFixed(2));
}

function getProjectStatus(project, progress, tasks) {
  if (tasks.length > 0 && progress === 100) return "Completed";

  const deadline = project.deadline ? new Date(project.deadline) : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (deadline && !Number.isNaN(deadline.getTime()) && deadline < today) {
    return "Delayed";
  }

  if (tasks.length > 0) return "In Progress";

  return "Not tracked";
}

function formatProject(project, progressRecord, acceptedApplications) {
  const tasks = progressRecord?.tasks || [];
  const progress = calculateProgress(tasks);
  const status = getProjectStatus(project, progress, tasks);

  const acceptedStudents = acceptedApplications
    .filter(application => String(application.project) === String(project._id))
    .filter(application => application.student)
    .map(application => ({
      id: String(application.student._id),
      name: application.student.name,
      email: application.student.email
    }));

  const leaderId = progressRecord?.teamLeader
    ? String(progressRecord.teamLeader._id || progressRecord.teamLeader)
    : null;

  const teamLeader = acceptedStudents.find(student => student.id === leaderId);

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
    completedTasks: tasks.filter(task => task.status === "Completed").length,
    pendingTasks: tasks.filter(task => task.status !== "Completed").length,
    progress,
    trackingAvailable: tasks.length > 0,
    deadline: project.deadline || null,
    status,
    projectStatus: project.status
  };
}

// GET /api/progress
router.get("/", async (req, res, next) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    const projectIds = projects.map(project => project._id);

    const [progressRecords, acceptedApplications] = await Promise.all([
      ProjectProgress.find({ project: { $in: projectIds } })
        .populate("teamLeader", "name email"),
      projectIds.length
        ? Application.find({
            project: { $in: projectIds },
            status: "Accepted"
          }).populate("student", "name email")
        : []
    ]);

    const progressByProject = new Map(
      progressRecords.map(record => [String(record.project), record])
    );

    const formattedProjects = projects.map(project =>
      formatProject(
        project,
        progressByProject.get(String(project._id)),
        acceptedApplications
      )
    );

    const completedProjects = formattedProjects.filter(
      project => project.status === "Completed"
    ).length;

    const ongoingProjects = formattedProjects.filter(
      project => project.status === "In Progress"
    ).length;

    const delayedProjects = formattedProjects.filter(
      project => project.status === "Delayed"
    ).length;

    const trackedProjects = formattedProjects.filter(
      project => project.progress !== null
    );

    const averageProgress = trackedProjects.length
      ? Number((
          trackedProjects.reduce((sum, project) => sum + project.progress, 0) /
          trackedProjects.length
        ).toFixed(2))
      : 0;

    res.json({
      summary: {
        totalProjects: projects.length,
        completedProjects,
        ongoingProjects,
        delayedProjects,
        averageProgress
      },
      projects: formattedProjects
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/progress/:projectId
// Saves the task list and optional team leader for a project.
router.put("/:projectId", async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { tasks, teamLeaderId } = req.body;

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({ message: "Invalid project ID" });
    }

    if (!Array.isArray(tasks)) {
      return res.status(400).json({ message: "Tasks must be an array" });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const cleanedTasks = [];

    for (const task of tasks) {
      const title = String(task.title || "").trim();
      const description = String(task.description || "").trim();
      const weight = Number(task.weight);
      const status = task.status || "Pending";

      if (!title) {
        return res.status(400).json({ message: "Every task needs a title" });
      }

      if (!Number.isFinite(weight) || weight < 1 || weight > 100) {
        return res.status(400).json({
          message: `Invalid weight for task "${title}". Use a value from 1 to 100.`
        });
      }

      if (!["Pending", "In Progress", "Completed"].includes(status)) {
        return res.status(400).json({
          message: `Invalid status for task "${title}"`
        });
      }

      cleanedTasks.push({
        title,
        description,
        weight,
        status
      });
    }

    let selectedLeader = null;

    if (teamLeaderId) {
      if (!mongoose.isValidObjectId(teamLeaderId)) {
        return res.status(400).json({ message: "Invalid team leader ID" });
      }

      const acceptedApplication = await Application.findOne({
        project: project._id,
        student: teamLeaderId,
        status: "Accepted"
      });

      if (!acceptedApplication) {
        return res.status(400).json({
          message: "Team leader must be a student with an accepted application"
        });
      }

      selectedLeader = teamLeaderId;
    }

    const update = {
      tasks: cleanedTasks
    };

    // Preserve the current leader if the field is omitted.
    // Send null to remove the existing leader.
    if (teamLeaderId !== undefined) {
      update.teamLeader = selectedLeader;
    }

    const progressRecord = await ProjectProgress.findOneAndUpdate(
      { project: project._id },
      { $set: update },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    ).populate("teamLeader", "name email");

    const acceptedApplications = await Application.find({
      project: project._id,
      status: "Accepted"
    }).populate("student", "name email");

    res.json({
      message: "Project progress saved successfully",
      project: formatProject(project, progressRecord, acceptedApplications)
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;