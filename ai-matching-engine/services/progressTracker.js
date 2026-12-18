
function generateProgressReport(projectProgress) {
    const totalProjects = projectProgress.length;

    let completedProjects = 0;
    let ongoingProjects = 0;
    let delayedProjects = 0;
    let totalProgress = 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const projects = projectProgress.map(project => {
        const tasks = project.tasks || [];

        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(
            task => task.status === "Completed"
        ).length;

        const pendingTasks = totalTasks - completedTasks;

        const calculatedProgress = totalTasks === 0
            ? project.progress
            : tasks.reduce((sum, task) => {
                return sum + (
                    task.status === "Completed" ? task.weight : 0
                );
            }, 0);

        const deadline = new Date(project.deadline);
        const isDelayed =
            project.status !== "Completed" &&
            deadline < today;

        if (project.status === "Completed") {
            completedProjects++;
        } else {
            ongoingProjects++;
        }

        if (isDelayed) {
            delayedProjects++;
        }

        totalProgress += calculatedProgress;

        return {
            ...project,
            progress: calculatedProgress,
            totalTasks,
            completedTasks,
            pendingTasks,
            isDelayed,
            status: isDelayed ? "Delayed" : project.status
        };
    });

    const averageProgress = totalProjects === 0
        ? 0
        : totalProgress / totalProjects;

    return {
        totalProjects,
        completedProjects,
        ongoingProjects,
        delayedProjects,
        averageProgress: Number(averageProgress.toFixed(2)),
        projects
    };
}

module.exports = generateProgressReport;
