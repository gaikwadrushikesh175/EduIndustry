
import { useEffect, useState } from "react";
import { apiFetch } from "../api";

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

    useEffect(() => {
        fetchProgress();
    }, []);

    // Fetch project progress from authenticated backend
    const fetchProgress = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await apiFetch("/api/progress");
            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to load project progress."
                );
            }

            setProjects(
                Array.isArray(data.projects) ? data.projects : []
            );

            setSummary(data.summary || {
                totalProjects: 0,
                completedProjects: 0,
                ongoingProjects: 0,
                delayedProjects: 0,
                averageProgress: 0
            });

        } catch (err) {
            setError(
                err.message ||
                "Unable to load project progress. Please check the backend."
            );
        } finally {
            setLoading(false);
        }
    };

    // Search and filter projects
    const filteredProjects = projects.filter(project => {
        const search = searchTerm.toLowerCase();

        const projectName = (project.projectName || "").toLowerCase();
        const teamLeader = (project.teamLeader || "").toLowerCase();

        const teamMembers = Array.isArray(project.teamMembers)
            ? project.teamMembers.join(", ").toLowerCase()
            : "";

        const matchesSearch =
            projectName.includes(search) ||
            teamLeader.includes(search) ||
            teamMembers.includes(search);

        const matchesStatus =
            statusFilter === "All" ||
            project.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Status styling
    const getStatusClass = (status) => {
        if (status === "Completed") return "completed-status";
        if (status === "Delayed") return "pending-status";
        return "active-status";
    };

    // Format deadline
    const formatDate = (date) => {
        if (!date) return "Not Set";

        const parsedDate = new Date(date + "T00:00:00");

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not Set";
        }

        return parsedDate.toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );
    };

    return (
        <div className="progress-page">

            <div>
                <h2>Project Progress Tracking</h2>
                <p className="analytics-description">
                    Monitor project completion, team activities, deadlines and task progress.
                </p>
            </div>

            {/* SUMMARY CARDS */}

            <div className="stats-grid">

                <div className="stat-card">
                    <h3>Total Projects</h3>
                    <h2>{summary.totalProjects}</h2>
                    <p>Projects being monitored</p>
                </div>

                <div className="stat-card">
                    <h3>Completed Projects</h3>
                    <h2>{summary.completedProjects}</h2>
                    <p>Successfully completed</p>
                </div>

                <div className="stat-card">
                    <h3>Ongoing Projects</h3>
                    <h2>{summary.ongoingProjects}</h2>
                    <p>Currently in progress</p>
                </div>

                <div className="stat-card">
                    <h3>Delayed Projects</h3>
                    <h2>{summary.delayedProjects}</h2>
                    <p>Past their deadlines</p>
                </div>

                <div className="stat-card">
                    <h3>Average Progress</h3>
                    <h2>{Number(summary.averageProgress || 0).toFixed(2)}%</h2>
                    <p>Overall project completion</p>
                </div>

            </div>

            {/* PROJECT MONITORING */}

            <div className="content-card">

                <div className="section-header">
                    <div>
                        <h3>Project Monitoring</h3>
                        <p>Track project progress and team task completion.</p>
                    </div>

                    <button
                        onClick={fetchProgress}
                        disabled={loading}
                    >
                        {loading ? "Loading..." : "Refresh"}
                    </button>
                </div>

                {/* SEARCH AND FILTER */}

                <div className="student-controls">

                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search project or team member..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />

                    <select
                        className="filter-select"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="All">All Status</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="Delayed">Delayed</option>
                    </select>

                </div>

                {/* LOADING */}

                {loading && (
                    <p>Loading project progress...</p>
                )}

                {/* ERROR */}

                {!loading && error && (
                    <div>
                        <p>{error}</p>

                        <button onClick={fetchProgress}>
                            Retry
                        </button>
                    </div>
                )}

                {/* PROJECT TABLE */}

                {!loading && !error && (
                    <div className="table-container">

                        <table>
                            <thead>
                                <tr>
                                    <th>Project</th>
                                    <th>Team Members</th>
                                    <th>Team Leader</th>
                                    <th>Tasks</th>
                                    <th>Progress</th>
                                    <th>Deadline</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredProjects.length > 0 ? (
                                    filteredProjects.map(project => (
                                        <tr key={project.id}>

                                            <td>
                                                <strong>
                                                    {project.projectName}
                                                </strong>
                                            </td>

                                            <td>
                                                {Array.isArray(project.teamMembers)
                                                    ? project.teamMembers.join(", ")
                                                    : "Not assigned"}
                                            </td>

                                            <td>
                                                {project.teamLeader || "Not assigned"}
                                            </td>

                                            <td>
                                                <strong>
                                                    {project.completedTasks || 0}/
                                                    {project.totalTasks || 0}
                                                </strong>
                                                <p>
                                                    {project.pendingTasks || 0} pending
                                                </p>
                                            </td>

                                            <td>
                                                <div className="progress-cell">

                                                    <div className="progress-bar">
                                                        <div
                                                            className="progress-fill"
                                                            style={{
                                                                width: `${Math.min(
                                                                    100,
                                                                    Math.max(
                                                                        0,
                                                                        Number(project.progress) || 0
                                                                    )
                                                                )}%`
                                                            }}
                                                        ></div>
                                                    </div>

                                                    <span>
                                                        {project.progress || 0}%
                                                    </span>

                                                </div>
                                            </td>

                                            <td>
                                                {formatDate(project.deadline)}
                                            </td>

                                            <td>
                                                <span
                                                    className={`status ${getStatusClass(project.status)}`}
                                                >
                                                    {project.status}
                                                </span>
                                            </td>

                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="7"
                                            style={{ textAlign: "center" }}
                                        >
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
