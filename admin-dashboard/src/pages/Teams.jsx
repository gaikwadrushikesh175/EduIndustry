
import { useEffect, useState } from "react";

function Teams() {
    const [teams, setTeams] = useState([
        {
            id: 1,
            name: "Team Innovators",
            project: "AI Healthcare Platform",
            leader: "Rahul Sharma",
            members: 4,
            mentor: "Dr. Amit Kulkarni",
            status: "Active"
        },
        {
            id: 2,
            name: "Code Warriors",
            project: "E-commerce Website",
            leader: "Priya Patil",
            members: 3,
            mentor: "Prof. Sneha Patil",
            status: "Completed"
        },
        {
            id: 3,
            name: "Tech Titans",
            project: "Smart Irrigation System",
            leader: "Amit Deshmukh",
            members: 5,
            mentor: "Dr. Rajesh Sharma",
            status: "Active"
        },
        {
            id: 4,
            name: "Data Geeks",
            project: "Data Analytics Dashboard",
            leader: "Sneha Kulkarni",
            members: 3,
            mentor: "Prof. Priya Deshmukh",
            status: "Pending"
        },
        {
            id: 5,
            name: "Future Builders",
            project: "Student Management System",
            leader: "Karan Shah",
            members: 4,
            mentor: "Dr. Rahul Joshi",
            status: "Active"
        }
    ]);

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [selectedTeam, setSelectedTeam] = useState(null);
    const [modalMode, setModalMode] = useState("");

    // AI Team Formation states
    const [aiTeam, setAiTeam] = useState(null);
    const [aiLoading, setAiLoading] = useState(true);
    const [aiError, setAiError] = useState("");

    // Fetch AI-generated team
    const fetchAITeam = async () => {
        try {
            setAiLoading(true);
            setAiError("");

            const response = await fetch(
                "http://localhost:5000/api/teams"
            );

            if (!response.ok) {
                throw new Error("Failed to fetch AI team data.");
            }

            const data = await response.json();

            // Support both new and older API response formats
            const normalizedData = Array.isArray(data)
                ? { team: data }
                : data;

            if (!Array.isArray(normalizedData.team)) {
                throw new Error(
                    normalizedData.message ||
                    "AI team data is unavailable."
                );
            }

            setAiTeam(normalizedData);
        } catch (error) {
            setAiError(error.message);
        } finally {
            setAiLoading(false);
        }
    };

    useEffect(() => {
        fetchAITeam();
    }, []);

    // Team statistics
    const totalTeams = teams.length;

    const activeTeams = teams.filter(
        team => team.status === "Active"
    ).length;

    const pendingTeams = teams.filter(
        team => team.status === "Pending"
    ).length;

    const completedTeams = teams.filter(
        team => team.status === "Completed"
    ).length;

    // Search and filter
    const filteredTeams = teams.filter(team => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            team.name.toLowerCase().includes(search) ||
            team.project.toLowerCase().includes(search) ||
            team.leader.toLowerCase().includes(search) ||
            team.mentor.toLowerCase().includes(search);

        const matchesStatus =
            statusFilter === "All" ||
            team.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Open view modal
    const handleView = (team) => {
        setSelectedTeam({ ...team });
        setModalMode("view");
    };

    // Open edit modal
    const handleEdit = (team) => {
        setSelectedTeam({ ...team });
        setModalMode("edit");
    };

    // Update selected team details
    const handleChange = (e) => {
        const { name, value } = e.target;

        setSelectedTeam(previous => ({
            ...previous,
            [name]: name === "members" ? Number(value) : value
        }));
    };

    // Save edited team
    const handleSave = () => {
        if (
            !selectedTeam.name.trim() ||
            !selectedTeam.project.trim() ||
            !selectedTeam.leader.trim() ||
            !selectedTeam.mentor.trim() ||
            selectedTeam.members < 1
        ) {
            alert("Please enter valid team details.");
            return;
        }

        setTeams(previous =>
            previous.map(team =>
                team.id === selectedTeam.id ? selectedTeam : team
            )
        );

        setModalMode("");
        setSelectedTeam(null);

        alert("Team updated successfully!");
    };

    // Delete team
    const handleDelete = (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this team?"
        );

        if (confirmDelete) {
            setTeams(previous =>
                previous.filter(team => team.id !== id)
            );
        }
    };

    // Close modal
    const closeModal = () => {
        setModalMode("");
        setSelectedTeam(null);
    };

    return (
        <section className="content-card">

            <div className="section-header">
                <h2>Team Management</h2>
                <span>Total Teams: {totalTeams}</span>
            </div>

            {/* AI Team Formation */}
            <div className="ai-team-section">

                <div className="ai-team-heading">
                    <div>
                        <h2>AI Team Formation</h2>
                        <p>
                            Teams automatically generated using student
                            skills and project requirements.
                        </p>
                    </div>

                    <span className="ai-team-badge">
                        AI Powered
                    </span>
                </div>

                {aiLoading ? (
                    <div className="ai-team-message">
                        Loading AI-generated team...
                    </div>
                ) : aiError ? (
                    <div className="ai-team-error">
                        <p>{aiError}</p>

                        <button
                            onClick={fetchAITeam}
                            className="ai-retry-btn"
                        >
                            Retry
                        </button>
                    </div>
                ) : aiTeam ? (
                    <div className="ai-team-content">

                        {/* Selected Project */}
                        <div className="ai-project-info">
                            <div>
                                <span className="ai-project-label">
                                    AI Selected Project
                                </span>

                                <h3>
                                    {aiTeam.project?.title ||
                                        "Project details unavailable"}
                                </h3>

                                <p>
                                    {aiTeam.project?.category ||
                                        "Category unavailable"}

                                    {aiTeam.project?.id &&
                                        ` · Project ID: ${aiTeam.project.id}`}
                                </p>
                            </div>
                        </div>

                        {/* AI Team Summary */}
                        <div className="ai-team-summary">

                            <div className="ai-summary-box">
                                <h3>{aiTeam.team.length}</h3>
                                <p>Selected Students</p>
                            </div>

                            <div className="ai-summary-box">
                                <h3>{aiTeam.coveredSkills?.length || 0}</h3>
                                <p>Covered Skills</p>
                            </div>

                            <div className="ai-summary-box">
                                <h3>{aiTeam.missingSkills?.length || 0}</h3>
                                <p>Missing Skills</p>
                            </div>

                            <div className="ai-summary-box">
                                <h3>{aiTeam.coveragePercentage}%</h3>
                                <p>Skill Coverage</p>
                            </div>

                        </div>

                        {/* Skill Coverage Progress */}
                        <div className="ai-coverage-section">

                            <div className="ai-coverage-heading">
                                <strong>Overall Skill Coverage</strong>
                                <span>{aiTeam.coveragePercentage}%</span>
                            </div>

                            <div className="ai-progress-track">
                                <div
                                    className="ai-progress-fill"
                                    style={{
                                        width: `${Math.min(
                                            100,
                                            Math.max(
                                                0,
                                                aiTeam.coveragePercentage || 0
                                            )
                                        )}%`
                                    }}
                                ></div>
                            </div>

                        </div>

                        {/* Selected Team Members */}
                        <h3 className="ai-subheading">
                            Selected Team Members
                        </h3>

                        <div className="ai-members-grid">

                            {aiTeam.team.map(student => (
                                <div
                                    className="ai-member-card"
                                    key={student.id}
                                >
                                    <h4>{student.name}</h4>

                                    <p className="ai-member-label">
                                        Student ID: {student.id}
                                    </p>

                                    <strong>Skills</strong>

                                    <div className="ai-skill-list">
                                        {student.skills.map((skill, index) => (
                                            <span
                                                key={index}
                                                className="ai-skill-tag"
                                            >
                                                {skill.name} - Level {skill.level}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}

                        </div>

                        {/* Covered and Missing Skills */}
                        <div className="ai-skills-result">

                            <div>
                                <h3>Covered Skills</h3>

                                {aiTeam.coveredSkills?.length > 0 ? (
                                    <div className="ai-skill-list">
                                        {aiTeam.coveredSkills.map(
                                            (skill, index) => (
                                                <span
                                                    className="ai-covered-tag"
                                                    key={index}
                                                >
                                                    {skill}
                                                </span>
                                            )
                                        )}
                                    </div>
                                ) : (
                                    <p>No skills covered.</p>
                                )}
                            </div>

                            <div>
                                <h3>Missing Skills</h3>

                                {aiTeam.missingSkills?.length > 0 ? (
                                    <div className="ai-skill-list">
                                        {aiTeam.missingSkills.map(
                                            (skill, index) => (
                                                <span
                                                    className="ai-missing-tag"
                                                    key={index}
                                                >
                                                    {skill}
                                                </span>
                                            )
                                        )}
                                    </div>
                                ) : (
                                    <p>All required skills are covered!</p>
                                )}
                            </div>

                        </div>

                    </div>
                ) : null}

            </div>

            {/* Team Statistics */}
            <div className="student-stats">

                <div className="student-stat-box">
                    <h3>{totalTeams}</h3>
                    <p>Total Teams</p>
                </div>

                <div className="student-stat-box">
                    <h3>{activeTeams}</h3>
                    <p>Active Teams</p>
                </div>

                <div className="student-stat-box">
                    <h3>{pendingTeams}</h3>
                    <p>Pending Teams</p>
                </div>

                <div className="student-stat-box">
                    <h3>{completedTeams}</h3>
                    <p>Completed Teams</p>
                </div>

            </div>

            {/* Search and Filter */}
            <div className="student-controls">

                <input
                    type="text"
                    placeholder="Search by team, project, leader or mentor..."
                    className="search-input"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />

                <select
                    className="filter-select"
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                >
                    <option value="All">All Teams</option>
                    <option value="Active">Active</option>
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                </select>

            </div>

            {/* Teams Table */}
            <div className="table-container">

                <table>
                    <thead>
                        <tr>
                            <th>Team Name</th>
                            <th>Project</th>
                            <th>Team Leader</th>
                            <th>Members</th>
                            <th>Faculty Mentor</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredTeams.length > 0 ? (
                            filteredTeams.map(team => (
                                <tr key={team.id}>
                                    <td>{team.name}</td>
                                    <td>{team.project}</td>
                                    <td>{team.leader}</td>
                                    <td>{team.members}</td>
                                    <td>{team.mentor}</td>

                                    <td>
                                        <span
                                            className={`status ${
                                                team.status === "Active"
                                                    ? "active-status"
                                                    : team.status === "Completed"
                                                    ? "completed-status"
                                                    : "pending-status"
                                            }`}
                                        >
                                            {team.status}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="project-actions">

                                            <button
                                                className="view-btn"
                                                onClick={() => handleView(team)}
                                            >
                                                View
                                            </button>

                                            <button
                                                className="edit-btn"
                                                onClick={() => handleEdit(team)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="delete-btn"
                                                onClick={() => handleDelete(team.id)}
                                            >
                                                Delete
                                            </button>

                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td
                                    colSpan="7"
                                    style={{ textAlign: "center" }}
                                >
                                    No teams found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

            </div>

            {/* View and Edit Modal */}
            {selectedTeam && (
                <div className="project-modal-overlay">

                    <div className="project-modal">

                        <div className="project-modal-header">
                            <h2>
                                {modalMode === "view"
                                    ? "Team Details"
                                    : "Edit Team"}
                            </h2>

                            <button
                                className="modal-close-btn"
                                onClick={closeModal}
                            >
                                &times;
                            </button>
                        </div>

                        {modalMode === "view" ? (
                            <div className="project-details">

                                <p>
                                    <strong>Team Name:</strong>{" "}
                                    {selectedTeam.name}
                                </p>

                                <p>
                                    <strong>Project:</strong>{" "}
                                    {selectedTeam.project}
                                </p>

                                <p>
                                    <strong>Team Leader:</strong>{" "}
                                    {selectedTeam.leader}
                                </p>

                                <p>
                                    <strong>Number of Members:</strong>{" "}
                                    {selectedTeam.members}
                                </p>

                                <p>
                                    <strong>Faculty Mentor:</strong>{" "}
                                    {selectedTeam.mentor}
                                </p>

                                <p>
                                    <strong>Status:</strong>{" "}
                                    {selectedTeam.status}
                                </p>

                            </div>
                        ) : (
                            <div className="project-edit-form">

                                <label>Team Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={selectedTeam.name}
                                    onChange={handleChange}
                                />

                                <label>Project Name</label>
                                <input
                                    type="text"
                                    name="project"
                                    value={selectedTeam.project}
                                    onChange={handleChange}
                                />

                                <label>Team Leader</label>
                                <input
                                    type="text"
                                    name="leader"
                                    value={selectedTeam.leader}
                                    onChange={handleChange}
                                />

                                <label>Number of Members</label>
                                <input
                                    type="number"
                                    name="members"
                                    min="1"
                                    value={selectedTeam.members}
                                    onChange={handleChange}
                                />

                                <label>Faculty Mentor</label>
                                <input
                                    type="text"
                                    name="mentor"
                                    value={selectedTeam.mentor}
                                    onChange={handleChange}
                                />

                                <label>Status</label>
                                <select
                                    name="status"
                                    value={selectedTeam.status}
                                    onChange={handleChange}
                                >
                                    <option value="Active">Active</option>
                                    <option value="Pending">Pending</option>
                                    <option value="Completed">Completed</option>
                                </select>

                                <div className="project-modal-actions">

                                    <button
                                        className="save-btn"
                                        onClick={handleSave}
                                    >
                                        Save Changes
                                    </button>

                                    <button
                                        className="cancel-btn"
                                        onClick={closeModal}
                                    >
                                        Cancel
                                    </button>

                                </div>

                            </div>
                        )}

                    </div>
                </div>
            )}

        </section>
    );
}

export default Teams;
