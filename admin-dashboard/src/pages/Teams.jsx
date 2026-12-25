
import { useEffect, useState } from "react";
import { apiFetch } from "../api";

function Teams() {
    const [teams, setTeams] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const [selectedTeam, setSelectedTeam] = useState(null);
    const [modalMode, setModalMode] = useState("");

    const [loading, setLoading] = useState(true);
    const [pageError, setPageError] = useState("");
    const [saving, setSaving] = useState(false);

    // Create Team states
    const [teamOptions, setTeamOptions] = useState([]);
    const [createForm, setCreateForm] = useState({
        name: "",
        projectId: "",
        memberIds: [],
        leaderId: "",
        mentor: "",
        status: "Pending"
    });

    // Separate Edit Team form state
    const [editForm, setEditForm] = useState({
        name: "",
        project: "",
        leader: "",
        members: 0,
        mentor: "",
        status: "Pending"
    });

    // AI Team Formation states
    const [aiTeam, setAiTeam] = useState(null);
    const [aiLoading, setAiLoading] = useState(true);
    const [aiError, setAiError] = useState("");

    // API helper
    const readResponse = async (response) => {
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Something went wrong.");
        }

        return data;
    };

    // Fetch saved teams
    const fetchTeams = async () => {
        try {
            setPageError("");

            const response = await apiFetch("/api/teams/managed");
            const data = await readResponse(response);

            setTeams(Array.isArray(data) ? data : []);
        } catch (error) {
            setPageError(error.message);
        } finally {
            setLoading(false);
        }
    };

    // Fetch projects and accepted students
    const fetchTeamOptions = async () => {
        try {
            const response = await apiFetch("/api/teams/options");
            const data = await readResponse(response);

            setTeamOptions(data.projects || []);
        } catch (error) {
            setPageError(error.message);
        }
    };

    // Fetch AI-generated team
    const fetchAITeam = async () => {
        try {
            setAiLoading(true);
            setAiError("");

            const response = await apiFetch("/api/teams");
            const data = await readResponse(response);

            const normalizedData = Array.isArray(data)
                ? { team: data }
                : data;

            if (!Array.isArray(normalizedData.team)) {
                throw new Error(
                    normalizedData.message || "Invalid AI team response."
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
        fetchTeams();
        fetchTeamOptions();
        fetchAITeam();
    }, []);

    // Available projects for creating a team
    const availableProjects = teamOptions.filter(
        project => !teams.some(
            team => team.projectId === project.id
        )
    );

    const selectedProject = teamOptions.find(
        project => project.id === createForm.projectId
    );

    const availableStudents = selectedProject?.acceptedStudents || [];

    // Statistics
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
            (team.name || "").toLowerCase().includes(search) ||
            (team.project || "").toLowerCase().includes(search) ||
            (team.leader || "").toLowerCase().includes(search) ||
            (team.mentor || "").toLowerCase().includes(search);

        const matchesStatus =
            statusFilter === "All" ||
            team.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Open Create modal
    const handleCreate = () => {
        setCreateForm({
            name: "",
            projectId: "",
            memberIds: [],
            leaderId: "",
            mentor: "",
            status: "Pending"
        });

        setModalMode("create");
        setSelectedTeam(null);

        fetchTeamOptions();
    };

    // Open View modal
    const handleView = (team) => {
        setSelectedTeam({ ...team });
        setModalMode("view");
    };

    // Open Edit modal and populate separate form
    const handleEdit = (team) => {
        setSelectedTeam({ ...team });

        setEditForm({
            name: team.name || "",
            project: team.project || "",
            leader: team.leader || "",
            members: team.members ?? 0,
            mentor: team.mentor || "",
            status: team.status || "Pending"
        });

        setModalMode("edit");
    };

    // Change create form
    const handleCreateChange = (e) => {
        const { name, value } = e.target;

        setCreateForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // Change selected project
    const handleProjectChange = (e) => {
        setCreateForm(previous => ({
            ...previous,
            projectId: e.target.value,
            memberIds: [],
            leaderId: ""
        }));
    };

    // Select or unselect students
    const handleMemberToggle = (studentId) => {
        setCreateForm(previous => {
            const alreadySelected = previous.memberIds.includes(studentId);

            const memberIds = alreadySelected
                ? previous.memberIds.filter(id => id !== studentId)
                : [...previous.memberIds, studentId];

            return {
                ...previous,
                memberIds,
                leaderId: memberIds.includes(previous.leaderId)
                    ? previous.leaderId
                    : ""
            };
        });
    };

    // Create and save team
    const handleCreateSubmit = async (e) => {
        e.preventDefault();

        if (!createForm.name.trim()) {
            alert("Please enter a team name.");
            return;
        }

        if (!createForm.projectId) {
            alert("Please select a project.");
            return;
        }

        if (createForm.memberIds.length === 0) {
            alert("Please select at least one team member.");
            return;
        }

        if (!createForm.leaderId) {
            alert("Please select a team leader.");
            return;
        }

        if (
            selectedProject &&
            createForm.memberIds.length > selectedProject.maxStudents
        ) {
            alert(
                `This project allows only ${selectedProject.maxStudents} students.`
            );
            return;
        }

        try {
            setSaving(true);

            const response = await apiFetch("/api/teams", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(createForm)
            });

            const data = await readResponse(response);

            setTeams(previous => [data.team, ...previous]);

            setModalMode("");
            setCreateForm({
                name: "",
                projectId: "",
                memberIds: [],
                leaderId: "",
                mentor: "",
                status: "Pending"
            });

            await fetchTeamOptions();

            alert(data.message || "Team created successfully.");
        } catch (error) {
            alert(error.message);
        } finally {
            setSaving(false);
        }
    };

    // Change separate edit form
    const handleEditChange = (e) => {
        const { name, value } = e.target;

        setEditForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // Save edited team to MongoDB
    const handleSave = async () => {
        if (!selectedTeam) return;

        if (!editForm.name.trim()) {
            alert("Please enter a team name.");
            return;
        }

        try {
            setSaving(true);

            const response = await apiFetch(
                `/api/teams/${selectedTeam.id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: editForm.name.trim(),
                        mentor: editForm.mentor.trim(),
                        status: editForm.status
                    })
                }
            );

            const data = await readResponse(response);

            setTeams(previous =>
                previous.map(team =>
                    team.id === selectedTeam.id
                        ? data.team
                        : team
                )
            );

            setModalMode("");
            setSelectedTeam(null);

            alert(data.message || "Team updated successfully.");
        } catch (error) {
            alert(error.message);
        } finally {
            setSaving(false);
        }
    };

    // Delete team from MongoDB
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to permanently delete this team?"
        );

        if (!confirmDelete) return;

        try {
            const response = await apiFetch(`/api/teams/${id}`, {
                method: "DELETE"
            });

            const data = await readResponse(response);

            setTeams(previous =>
                previous.filter(team => team.id !== id)
            );

            alert(data.message || "Team deleted successfully.");

            await fetchTeamOptions();
        } catch (error) {
            alert(error.message);
        }
    };

    // Close modal
    const closeModal = () => {
        setModalMode("");
        setSelectedTeam(null);

        setEditForm({
            name: "",
            project: "",
            leader: "",
            members: 0,
            mentor: "",
            status: "Pending"
        });
    };

    return (
        <section className="content-card">

            <div className="section-header">
                <h2>Team Management</h2>

                <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px"
                }}>
                    <span>Total Teams: {totalTeams}</span>

                    <button
                        className="save-btn"
                        onClick={handleCreate}
                    >
                        + Create Team
                    </button>
                </div>
            </div>

            {pageError && (
                <div className="ai-team-error">
                    <p>{pageError}</p>

                    <button
                        className="ai-retry-btn"
                        onClick={() => {
                            fetchTeams();
                            fetchTeamOptions();
                        }}
                    >
                        Retry
                    </button>
                </div>
            )}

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
                ) : !aiTeam?.project ? (
                    <div className="ai-team-message">
                        No project or student data available for AI team
                        formation yet. Recommendations will appear when
                        projects and students are added.
                    </div>
                ) : (
                    <div className="ai-team-content">

                        <div className="ai-project-info">
                            <div>
                                <span className="ai-project-label">
                                    AI Selected Project
                                </span>

                                <h3>
                                    {aiTeam.project.title ||
                                        "Project details unavailable"}
                                </h3>

                                <p>
                                    {aiTeam.project.category ||
                                        "Category unavailable"}

                                    {aiTeam.project.id &&
                                        ` · Project ID: ${aiTeam.project.id}`}
                                </p>
                            </div>
                        </div>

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
                                <h3>{aiTeam.coveragePercentage || 0}%</h3>
                                <p>Skill Coverage</p>
                            </div>

                        </div>

                        <div className="ai-coverage-section">

                            <div className="ai-coverage-heading">
                                <strong>Overall Skill Coverage</strong>
                                <span>
                                    {aiTeam.coveragePercentage || 0}%
                                </span>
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

                        <h3 className="ai-subheading">
                            Selected Team Members
                        </h3>

                        {aiTeam.team.length > 0 ? (
                            <div className="ai-members-grid">

                                {aiTeam.team.map((student, index) => (
                                    <div
                                        className="ai-member-card"
                                        key={student.id || index}
                                    >
                                        <h4>{student.name}</h4>

                                        <p className="ai-member-label">
                                            Student ID: {student.id || "N/A"}
                                        </p>

                                        <strong>Skills</strong>

                                        <div className="ai-skill-list">
                                            {(student.skills || []).map(
                                                (skill, skillIndex) => (
                                                    <span
                                                        key={skillIndex}
                                                        className="ai-skill-tag"
                                                    >
                                                        {skill.name} - Level{" "}
                                                        {skill.level}
                                                    </span>
                                                )
                                            )}
                                        </div>
                                    </div>
                                ))}

                            </div>
                        ) : (
                            <p>No students selected for this project yet.</p>
                        )}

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
                )}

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
                        {loading ? (
                            <tr>
                                <td colSpan="7" style={{ textAlign: "center" }}>
                                    Loading teams...
                                </td>
                            </tr>
                        ) : filteredTeams.length > 0 ? (
                            filteredTeams.map(team => (
                                <tr key={team.id}>
                                    <td>{team.name}</td>
                                    <td>{team.project}</td>
                                    <td>{team.leader}</td>
                                    <td>{team.members}</td>
                                    <td>{team.mentor || "Not assigned"}</td>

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
                                <td colSpan="7" style={{ textAlign: "center" }}>
                                    No teams found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

            </div>

            {/* Create, View and Edit Modals */}
            {modalMode && (
                <div className="project-modal-overlay">

                    <div
                        className="project-modal"
                        style={{
                            maxWidth: modalMode === "create" ? "650px" : "500px",
                            maxHeight: "85vh",
                            overflowY: "auto"
                        }}
                    >

                        <div className="project-modal-header">
                            <h2>
                                {modalMode === "create"
                                    ? "Create New Team"
                                    : modalMode === "view"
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

                        {/* CREATE FORM */}
                        {modalMode === "create" && (
                            <form
                                className="project-edit-form"
                                onSubmit={handleCreateSubmit}
                            >

                                <label>Team Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Enter team name"
                                    value={createForm.name}
                                    onChange={handleCreateChange}
                                    required
                                    maxLength="120"
                                />

                                <label>Select Project</label>
                                <select
                                    name="projectId"
                                    value={createForm.projectId}
                                    onChange={handleProjectChange}
                                    required
                                >
                                    <option value="">Choose a project</option>

                                    {availableProjects.map(project => (
                                        <option
                                            key={project.id}
                                            value={project.id}
                                        >
                                            {project.title} (Max {project.maxStudents} students)
                                        </option>
                                    ))}
                                </select>

                                {availableProjects.length === 0 && (
                                    <p style={{ color: "#d97706" }}>
                                        No available projects. A project must
                                        be active and must not already have a team.
                                    </p>
                                )}

                                <label>
                                    Select Accepted Students
                                </label>

                                {!createForm.projectId ? (
                                    <p>Select a project first.</p>
                                ) : availableStudents.length === 0 ? (
                                    <p>
                                        No accepted students are available
                                        for this project.
                                    </p>
                                ) : (
                                    <div style={{
                                        border: "1px solid #ddd",
                                        borderRadius: "8px",
                                        padding: "12px",
                                        maxHeight: "180px",
                                        overflowY: "auto"
                                    }}>
                                        {availableStudents.map(student => (
                                            <label
                                                key={student.id}
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "10px",
                                                    padding: "7px 0",
                                                    cursor: "pointer"
                                                }}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={createForm.memberIds.includes(student.id)}
                                                    disabled={
                                                        !createForm.memberIds.includes(student.id) &&
                                                        createForm.memberIds.length >= (selectedProject?.maxStudents || 0)
                                                    }
                                                    onChange={() => handleMemberToggle(student.id)}
                                                />

                                                <span>
                                                    {student.name} ({student.email})
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                )}

                                <p style={{ fontSize: "13px", color: "#666" }}>
                                    Selected: {createForm.memberIds.length}
                                    {" / "}
                                    {selectedProject?.maxStudents || 0} students
                                </p>

                                <label>Team Leader</label>
                                <select
                                    name="leaderId"
                                    value={createForm.leaderId}
                                    onChange={handleCreateChange}
                                    required
                                    disabled={createForm.memberIds.length === 0}
                                >
                                    <option value="">Choose team leader</option>

                                    {availableStudents
                                        .filter(student =>
                                            createForm.memberIds.includes(student.id)
                                        )
                                        .map(student => (
                                            <option
                                                key={student.id}
                                                value={student.id}
                                            >
                                                {student.name}
                                            </option>
                                        ))}
                                </select>

                                <label>Faculty Mentor</label>
                                <input
                                    type="text"
                                    name="mentor"
                                    placeholder="Enter faculty mentor name"
                                    value={createForm.mentor}
                                    onChange={handleCreateChange}
                                    maxLength="120"
                                />

                                <label>Status</label>
                                <select
                                    name="status"
                                    value={createForm.status}
                                    onChange={handleCreateChange}
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="Active">Active</option>
                                    <option value="Completed">Completed</option>
                                </select>

                                <div className="project-modal-actions">

                                    <button
                                        type="submit"
                                        className="save-btn"
                                        disabled={saving || availableProjects.length === 0}
                                    >
                                        {saving ? "Creating..." : "Create Team"}
                                    </button>

                                    <button
                                        type="button"
                                        className="cancel-btn"
                                        onClick={closeModal}
                                        disabled={saving}
                                    >
                                        Cancel
                                    </button>

                                </div>

                            </form>
                        )}

                        {/* VIEW MODAL */}
                        {modalMode === "view" && selectedTeam && (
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
                                    <strong>Team Members:</strong>
                                </p>

                                {selectedTeam.memberNames?.length > 0 ? (
                                    <ul>
                                        {selectedTeam.memberNames.map(
                                            (name, index) => (
                                                <li key={index}>{name}</li>
                                            )
                                        )}
                                    </ul>
                                ) : (
                                    <p>No members assigned.</p>
                                )}

                                <p>
                                    <strong>Number of Members:</strong>{" "}
                                    {selectedTeam.members}
                                </p>

                                <p>
                                    <strong>Faculty Mentor:</strong>{" "}
                                    {selectedTeam.mentor || "Not assigned"}
                                </p>

                                <p>
                                    <strong>Status:</strong>{" "}
                                    {selectedTeam.status}
                                </p>

                                <button
                                    className="cancel-btn"
                                    onClick={closeModal}
                                >
                                    Close
                                </button>

                            </div>
                        )}

                        {/* EDIT MODAL */}
                        {modalMode === "edit" && selectedTeam && (
                            <div className="project-edit-form">

                                <label>Team Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={editForm.name}
                                    onChange={handleEditChange}
                                    maxLength="120"
                                />

                                <label>Project</label>
                                <input
                                    type="text"
                                    value={editForm.project}
                                    disabled
                                />

                                <label>Team Leader</label>
                                <input
                                    type="text"
                                    value={editForm.leader}
                                    disabled
                                />

                                <label>Number of Members</label>
                                <input
                                    type="number"
                                    value={editForm.members}
                                    disabled
                                />

                                <label>Faculty Mentor</label>
                                <input
                                    type="text"
                                    name="mentor"
                                    value={editForm.mentor}
                                    onChange={handleEditChange}
                                    maxLength="120"
                                />

                                <label>Status</label>
                                <select
                                    name="status"
                                    value={editForm.status}
                                    onChange={handleEditChange}
                                >
                                    <option value="Active">Active</option>
                                    <option value="Pending">Pending</option>
                                    <option value="Completed">Completed</option>
                                </select>

                                <div className="project-modal-actions">

                                    <button
                                        type="button"
                                        className="save-btn"
                                        onClick={handleSave}
                                        disabled={saving}
                                    >
                                        {saving ? "Saving..." : "Save Changes"}
                                    </button>

                                    <button
                                        type="button"
                                        className="cancel-btn"
                                        onClick={closeModal}
                                        disabled={saving}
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
