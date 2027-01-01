
import { useEffect, useState } from "react";
import { apiFetch } from "../api";

const emptyTask = () => ({
    title: "",
    description: "",
    weight: 25,
    status: "Pending"
});

function Progress() {
    const [projects, setProjects] = useState([]);
    const [summary, setSummary] = useState({
        totalProjects: 0,
        completedProjects: 0,
        ongoingProjects: 0,
        delayedProjects: 0,
        averageProgress: 0
    });

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [expandedProject, setExpandedProject] = useState(null);
    const [draftTasks, setDraftTasks] = useState([]);
    const [draftLeader, setDraftLeader] = useState("");
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    const fetchProgress = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await apiFetch("/api/progress");
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load progress.");
            }

            setProjects(Array.isArray(data.projects) ? data.projects : []);
            setSummary(data.summary || {
                totalProjects: 0,
                completedProjects: 0,
                ongoingProjects: 0,
                delayedProjects: 0,
                averageProgress: 0
            });
        } catch (err) {
            setError(err.message || "Unable to load project progress.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProgress();
    }, []);

    const openEditor = project => {
        setExpandedProject(project.id);
        setDraftTasks(
            (project.tasks || []).map(task => ({
                id: task.id,
                title: task.title,
                description: task.description || "",
                weight: task.weight,
                status: task.status
            }))
        );
        setDraftLeader(project.teamLeaderId || "");
        setMessage("");
    };

    const closeEditor = () => {
        setExpandedProject(null);
        setDraftTasks([]);
        setDraftLeader("");
        setMessage("");
    };

    const updateTask = (index, field, value) => {
        setDraftTasks(current =>
            current.map((task, i) =>
                i === index ? { ...task, [field]: value } : task
            )
        );
    };

    const addTask = () => {
        setDraftTasks(current => [...current, emptyTask()]);
    };

    const deleteTask = index => {
        setDraftTasks(current => current.filter((_, i) => i !== index));
    };

    const saveProgress = async project => {
        if (saving) return;

        if (draftTasks.some(task => !task.title.trim())) {
            setMessage("Please enter a title for every task.");
            return;
        }

        const invalidWeight = draftTasks.some(task =>
            !Number.isFinite(Number(task.weight)) ||
            Number(task.weight) < 1 ||
            Number(task.weight) > 100
        );

        if (invalidWeight) {
            setMessage("Task weights must be between 1 and 100.");
            return;
        }

        try {
            setSaving(true);
            setMessage("");

            const response = await apiFetch(`/api/progress/${project.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    tasks: draftTasks.map(task => ({
                        title: task.title.trim(),
                        description: task.description,
                        weight: Number(task.weight),
                        status: task.status
                    })),
                    teamLeaderId: draftLeader || null
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to save progress.");
            }

            setMessage("Progress saved successfully!");
            await fetchProgress();

            setExpandedProject(null);
            setDraftTasks([]);
            setDraftLeader("");
        } catch (err) {
            setMessage(err.message || "Unable to save progress.");
        } finally {
            setSaving(false);
        }
    };

    const filteredProjects = projects.filter(project => {
        const search = searchTerm.toLowerCase();

        const members = (project.teamMembers || [])
            .map(member => member.name)
            .join(", ")
            .toLowerCase();

        const matchesSearch =
            (project.projectName || "").toLowerCase().includes(search) ||
            (project.teamLeader || "").toLowerCase().includes(search) ||
            members.includes(search);

        const matchesStatus =
            statusFilter === "All" || project.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const getStatusClass = status => {
        if (status === "Completed") return "completed-status";
        if (status === "Delayed") return "pending-status";
        if (status === "Not tracked") return "not-tracked-status";
        return "active-status";
    };

    const formatDate = date => {
        if (!date) return "Not Set";

        const parsed = new Date(date);

        return Number.isNaN(parsed.getTime())
            ? "Not Set"
            : parsed.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
            });
    };

    return (
        <div className="progress-page">
            <div>
                <h2>Project Progress Tracking</h2>
                <p className="analytics-description">
                    Manage project tasks, teams, deadlines and completion.
                </p>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <h3>Total Projects</h3>
                    <h2>{summary.totalProjects}</h2>
                    <p>Projects in database</p>
                </div>

                <div className="stat-card">
                    <h3>Completed Projects</h3>
                    <h2>{summary.completedProjects}</h2>
                    <p>All tasks completed</p>
                </div>

                <div className="stat-card">
                    <h3>Ongoing Projects</h3>
                    <h2>{summary.ongoingProjects}</h2>
                    <p>Projects with tracked tasks</p>
                </div>

                <div className="stat-card">
                    <h3>Delayed Projects</h3>
                    <h2>{summary.delayedProjects}</h2>
                    <p>Past their deadlines</p>
                </div>

                <div className="stat-card">
                    <h3>Average Progress</h3>
                    <h2>{Number(summary.averageProgress || 0).toFixed(2)}%</h2>
                    <p>Average of tracked projects</p>
                </div>
            </div>

            <div className="content-card">
                <div className="section-header">
                    <div>
                        <h3>Project Monitoring</h3>
                        <p>Manage tasks and monitor actual project progress.</p>
                    </div>

                    <button onClick={fetchProgress} disabled={loading || saving}>
                        {loading ? "Loading..." : "Refresh"}
                    </button>
                </div>

                <div className="student-controls">
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search project or team member..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />

                    <select
                        className="filter-select"
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                    >
                        <option value="All">All Status</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="Delayed">Delayed</option>
                        <option value="Not tracked">Not tracked</option>
                    </select>
                </div>

                {loading && <p>Loading project progress...</p>}

                {!loading && error && (
                    <div>
                        <p className="progress-error">{error}</p>
                        <button onClick={fetchProgress}>Retry</button>
                    </div>
                )}

                {!loading && !error && (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Project</th>
                                    <th>Accepted Students</th>
                                    <th>Team Leader</th>
                                    <th>Tasks</th>
                                    <th>Progress</th>
                                    <th>Deadline</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredProjects.length > 0 ? (
                                    filteredProjects.map(project => (
                                        <>
                                            <tr key={project.id}>
                                                <td>
                                                    <strong>{project.projectName}</strong>
                                                </td>

                                                <td>
                                                    {project.teamMembers?.length
                                                        ? project.teamMembers.map(member =>
                                                            member.name
                                                        ).join(", ")
                                                        : "Not assigned"}
                                                </td>

                                                <td>{project.teamLeader || "Not assigned"}</td>

                                                <td>
                                                    {project.totalTasks || 0}
                                                </td>

                                                <td>
                                                    {project.progress === null ? (
                                                        "Not tracked"
                                                    ) : (
                                                        <div className="progress-cell">
                                                            <div className="progress-bar">
                                                                <div
                                                                    className="progress-fill"
                                                                    style={{
                                                                        width: `${project.progress}%`
                                                                    }}
                                                                />
                                                            </div>
                                                            <span>{project.progress}%</span>
                                                        </div>
                                                    )}
                                                </td>

                                                <td>{formatDate(project.deadline)}</td>

                                                <td>
                                                    <span className={`status ${getStatusClass(project.status)}`}>
                                                        {project.status}
                                                    </span>
                                                </td>

                                                <td>
                                                    <button
                                                        className="manage-task-button"
                                                        onClick={() =>
                                                            expandedProject === project.id
                                                                ? closeEditor()
                                                                : openEditor(project)
                                                        }
                                                    >
                                                        {expandedProject === project.id
                                                            ? "Close"
                                                            : "Manage"}
                                                    </button>
                                                </td>
                                            </tr>

                                            {expandedProject === project.id && (
                                                <tr key={`${project.id}-editor`}>
                                                    <td colSpan="8">
                                                        <div className="task-editor">
                                                            <h3>
                                                                Manage: {project.projectName}
                                                            </h3>

                                                            <div className="leader-field">
                                                                <label>Team Leader</label>
                                                                <select
                                                                    value={draftLeader}
                                                                    onChange={e =>
                                                                        setDraftLeader(e.target.value)
                                                                    }
                                                                >
                                                                    <option value="">
                                                                        Not assigned
                                                                    </option>

                                                                    {(project.teamMembers || []).map(member => (
                                                                        <option
                                                                            key={member.id}
                                                                            value={member.id}
                                                                        >
                                                                            {member.name} ({member.email})
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            </div>

                                                            <div className="task-editor-heading">
                                                                <h4>Project Tasks</h4>
                                                                <button
                                                                    type="button"
                                                                    className="add-task-button"
                                                                    onClick={addTask}
                                                                >
                                                                    + Add Task
                                                                </button>
                                                            </div>

                                                            {draftTasks.length === 0 && (
                                                                <p className="no-tasks">
                                                                    No tasks added yet. Add your first task.
                                                                </p>
                                                            )}

                                                            {draftTasks.map((task, index) => (
                                                                <div
                                                                    className="task-form-card"
                                                                    key={index}
                                                                >
                                                                    <div className="task-form-top">
                                                                        <strong>Task {index + 1}</strong>
                                                                        <button
                                                                            type="button"
                                                                            className="delete-task-button"
                                                                            onClick={() => deleteTask(index)}
                                                                        >
                                                                            Delete
                                                                        </button>
                                                                    </div>

                                                                    <label>Task Title</label>
                                                                    <input
                                                                        value={task.title}
                                                                        maxLength={160}
                                                                        placeholder="Enter task title"
                                                                        onChange={e =>
                                                                            updateTask(index, "title", e.target.value)
                                                                        }
                                                                    />

                                                                    <label>Description</label>
                                                                    <textarea
                                                                        value={task.description}
                                                                        maxLength={1000}
                                                                        placeholder="Describe this task"
                                                                        onChange={e =>
                                                                            updateTask(index, "description", e.target.value)
                                                                        }
                                                                    />

                                                                    <div className="task-fields-row">
                                                                        <div>
                                                                            <label>Weight (%)</label>
                                                                            <input
                                                                                type="number"
                                                                                min="1"
                                                                                max="100"
                                                                                value={task.weight}
                                                                                onChange={e =>
                                                                                    updateTask(index, "weight", e.target.value)
                                                                                }
                                                                            />
                                                                        </div>

                                                                        <div>
                                                                            <label>Status</label>
                                                                            <select
                                                                                value={task.status}
                                                                                onChange={e =>
                                                                                    updateTask(index, "status", e.target.value)
                                                                                }
                                                                            >
                                                                                <option value="Pending">Pending</option>
                                                                                <option value="In Progress">In Progress</option>
                                                                                <option value="Completed">Completed</option>
                                                                            </select>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ))}

                                                            <p className="weight-note">
                                                                Total task weight: {draftTasks.reduce(
                                                                    (sum, task) => sum + (Number(task.weight) || 0),
                                                                    0
                                                                )}%. Progress is calculated proportionally using task weights.
                                                            </p>

                                                            {message && (
                                                                <p className="progress-message">{message}</p>
                                                            )}

                                                            <div className="task-editor-actions">
                                                                <button
                                                                    className="save-progress-button"
                                                                    onClick={() => saveProgress(project)}
                                                                    disabled={saving}
                                                                >
                                                                    {saving ? "Saving..." : "Save Progress"}
                                                                </button>

                                                                <button
                                                                    className="cancel-progress-button"
                                                                    onClick={closeEditor}
                                                                    disabled={saving}
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="8" style={{ textAlign: "center" }}>
                                            No projects found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Progress;
