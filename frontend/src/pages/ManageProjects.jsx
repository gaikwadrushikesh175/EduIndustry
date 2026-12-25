import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

const emptyProject = {
  title: "",
  description: "",
  skills: "",
  duration: "",
  projectType: "",
  students: "",
  deadline: "",
  status: "Active",
};

function getProjects() {
  try {
    const saved = localStorage.getItem("projects");
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Unable to load projects:", error);
    return [];
  }
}

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getProjectDate(deadline) {
  if (!deadline) return "";
  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) return String(deadline).slice(0, 10);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function ManageProjects() {
  const [projects, setProjects] = useState(getProjects);
  const [query, setQuery] = useState("");
  const [editId, setEditId] = useState(null);
  const [editProject, setEditProject] = useState({ ...emptyProject });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchProjects() {
      const token = localStorage.getItem("token");
      if (!token) {
        setProjects(getProjects());
        setLoading(false);
        return;
      }

      try {
        const { data } = await API.get("/projects/mine");
        if (cancelled) return;
        const loaded = Array.isArray(data) ? data : data?.projects || [];
        setProjects(loaded);
        localStorage.setItem("projects", JSON.stringify(loaded));
      } catch (err) {
        if (!cancelled) {
          console.error("Fetch projects error:", err);
          setError(err.response?.data?.message || err.message || "Unable to load projects.");
          setProjects(getProjects());
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchProjects();
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        String(p.title || "").toLowerCase().includes(q) ||
        String(p.skills || "").toLowerCase().includes(q) ||
        String(p.status || "Active").toLowerCase().includes(q)
    );
  }, [projects, query]);

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this project?")) return;

    const token = localStorage.getItem("token");
    try {
      if (token) {
        await API.delete(`/projects/${id}`);
      }

      const updated = projects.filter((p) => String(p._id || p.id) !== String(id));
      setProjects(updated);
      localStorage.setItem("projects", JSON.stringify(updated));
      setMessage("Project deleted successfully.");
      setError("");

      if (String(editId) === String(id)) {
        setEditId(null);
        setEditProject({ ...emptyProject });
      }
    } catch (err) {
      console.error("Delete project error:", err);
      setError(err.response?.data?.message || err.message || "Unable to delete project.");
      setMessage("");
    }
  }

  function handleEdit(project) {
    setEditId(project._id || project.id);
    setEditProject({
      ...emptyProject,
      ...project,
      students: String(project.students ?? ""),
      deadline: getProjectDate(project.deadline),
      status: project.status || "Active",
    });
    setMessage("");
    setError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setEditProject((previous) => ({ ...previous, [name]: value }));
    setMessage("");
    setError("");
  }

  async function handleUpdate(event) {
    event.preventDefault();

    const updatedDetails = {
      ...editProject,
      title: editProject.title.trim(),
      description: editProject.description.trim(),
      skills: editProject.skills.trim(),
      students: String(editProject.students).trim(),
    };

    const studentCount = Number(updatedDetails.students);
    if (!Number.isInteger(studentCount) || studentCount < 1 || studentCount > 100) {
      setError("Students required must be between 1 and 100.");
      return;
    }

    if (updatedDetails.deadline < getTodayDate()) {
      setError("Application deadline cannot be in the past.");
      return;
    }

    const token = localStorage.getItem("token");
    setSaving(true);
    setMessage("");
    setError("");

    try {
      let updatedProject = { ...updatedDetails, students: String(studentCount) };

      if (token) {
        const { data } = await API.put(`/projects/${editId}`, {
          ...updatedDetails,
          students: studentCount,
        });
        updatedProject = { ...updatedProject, ...(data.project || data) };
      }

      const updatedProjects = projects.map((p) =>
        String(p._id || p.id) === String(editId) ? { ...p, ...updatedProject } : p
      );

      setProjects(updatedProjects);
      localStorage.setItem("projects", JSON.stringify(updatedProjects));
      setEditId(null);
      setEditProject({ ...emptyProject });
      setMessage(token ? "Project updated successfully!" : "Project updated locally.");
    } catch (err) {
      console.error("Update project error:", err);
      setError(err.response?.data?.message || err.message || "Unable to update project.");
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setEditId(null);
    setEditProject({ ...emptyProject });
    setError("");
    setMessage("");
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("loggedInUser");
  }

  const activeProjects = projects.filter((p) => (p.status || "Active") === "Active").length;
  const totalOpportunities = projects.reduce((sum, p) => sum + (Number(p.students) || 0), 0);

  return (
    <div className="dashboard manage-projects-page">
      <aside className="sidebar">
        <h2>Company Portal</h2>
        <nav>
          <Link to="/company-dashboard">Dashboard</Link>
          <Link to="/company-profile">Company Profile</Link>
          <Link to="/post-project">Post Project</Link>
          <Link to="/manage-projects" className="active-link">My Projects</Link>
          <Link to="/applications">Applications</Link>
        </nav>
        <Link to="/" className="logout" onClick={handleLogout}>Logout</Link>
      </aside>

      <main className="dashboard-content manage-projects-content">
        <header className="dashboard-header manage-projects-header">
          <div>
            <span className="manage-projects-eyebrow">PROJECT MANAGEMENT</span>
            <h1>My Projects</h1>
            <p>View, update and manage your company&apos;s posted projects.</p>
          </div>

          <div className="company-dashboard-header-actions">
            <input
              type="search"
              placeholder="Filter by title, skill, status..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                minWidth: 210,
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid var(--border-subtle)",
                background: "var(--bg-surface)",
                fontSize: "13px",
              }}
            />
            <Link to="/post-project" className="profile-link">+ Post New Project</Link>
          </div>
        </header>

        <section className="manage-projects-overview">
          <div className="manage-overview-card">
            <span className="manage-overview-icon">📁</span>
            <div>
              <p>Total Projects</p>
              <h3>{projects.length}</h3>
            </div>
          </div>

          <div className="manage-overview-card">
            <span className="manage-overview-icon">🟢</span>
            <div>
              <p>Active Projects</p>
              <h3>{activeProjects}</h3>
            </div>
          </div>

          <div className="manage-overview-card">
            <span className="manage-overview-icon">👥</span>
            <div>
              <p>Student Opportunities</p>
              <h3>{totalOpportunities}</h3>
            </div>
          </div>
        </section>

        {message && <p className="manage-projects-message success" role="status">✓ {message}</p>}
        {error && <p className="manage-projects-message error" role="alert">{error}</p>}

        <section className="dashboard-section manage-projects-section">
          <div className="manage-projects-section-heading">
            <div>
              <h2>All Posted Projects</h2>
              <p>Manage your project listings and AI recommendations.</p>
            </div>
            <span className="manage-project-count">
              {visibleProjects.length} {visibleProjects.length === 1 ? "Project" : "Projects"}
            </span>
          </div>

          {loading ? (
            <p>Loading projects...</p>
          ) : visibleProjects.length === 0 ? (
            <div className="empty-state manage-projects-empty">
              <div className="manage-empty-icon">📂</div>
              <h3>{query ? "No matching projects" : "No projects posted yet"}</h3>
              <p>
                {query
                  ? "Try another search term."
                  : "Create your first project to start connecting with talented students."}
              </p>
              {!query && (
                <Link to="/post-project" className="primary-button">+ Post New Project</Link>
              )}
            </div>
          ) : (
            <div className="manage-projects-list">
              {visibleProjects.map((project) => {
                const projectId = project._id || project.id;
                const isEditing = String(editId) === String(projectId);

                return (
                  <article className="manage-project-card" key={projectId}>
                    {isEditing ? (
                      <form onSubmit={handleUpdate} className="manage-edit-form">
                        <div className="manage-edit-heading">
                          <div>
                            <span className="manage-projects-eyebrow">PROJECT SETTINGS</span>
                            <h3>Edit Project Details</h3>
                          </div>
                          <button type="button" className="manage-cancel-top" onClick={handleCancel}>✕</button>
                        </div>

                        <div className="edit-form-grid">
                          <div className="form-field">
                            <label htmlFor={`edit-title-${projectId}`}>Project Title</label>
                            <input
                              id={`edit-title-${projectId}`}
                              type="text"
                              name="title"
                              value={editProject.title}
                              onChange={handleChange}
                              required
                            />
                          </div>

                          <div className="form-field">
                            <label htmlFor={`edit-skills-${projectId}`}>Required Skills</label>
                            <input
                              id={`edit-skills-${projectId}`}
                              type="text"
                              name="skills"
                              value={editProject.skills}
                              onChange={handleChange}
                              required
                            />
                          </div>

                          <div className="form-field full-width-field">
                            <label htmlFor={`edit-description-${projectId}`}>Description</label>
                            <textarea
                              id={`edit-description-${projectId}`}
                              name="description"
                              rows="4"
                              value={editProject.description}
                              onChange={handleChange}
                              required
                            />
                          </div>

                          <div className="form-field">
                            <label htmlFor={`edit-duration-${projectId}`}>Duration</label>
                            <select
                              id={`edit-duration-${projectId}`}
                              name="duration"
                              value={editProject.duration}
                              onChange={handleChange}
                              required
                            >
                              <option value="">Select Duration</option>
                              <option>1 Month</option>
                              <option>2 Months</option>
                              <option>3 Months</option>
                              <option>6 Months</option>
                              <option>More than 6 Months</option>
                            </select>
                          </div>

                          <div className="form-field">
                            <label htmlFor={`edit-type-${projectId}`}>Project Type</label>
                            <select
                              id={`edit-type-${projectId}`}
                              name="projectType"
                              value={editProject.projectType}
                              onChange={handleChange}
                              required
                            >
                              <option value="">Select Project Type</option>
                              <option>Internship</option>
                              <option>Academic Project</option>
                              <option>Live Industry Project</option>
                              <option>Research Project</option>
                            </select>
                          </div>

                          <div className="form-field">
                            <label htmlFor={`edit-students-${projectId}`}>Number of Students</label>
                            <input
                              id={`edit-students-${projectId}`}
                              type="number"
                              name="students"
                              min="1"
                              max="100"
                              step="1"
                              value={editProject.students}
                              onChange={handleChange}
                              required
                            />
                          </div>

                          <div className="form-field">
                            <label htmlFor={`edit-deadline-${projectId}`}>Application Deadline</label>
                            <input
                              id={`edit-deadline-${projectId}`}
                              type="date"
                              name="deadline"
                              min={getTodayDate()}
                              value={editProject.deadline}
                              onChange={handleChange}
                              required
                            />
                          </div>

                          <div className="form-field">
                            <label htmlFor={`edit-status-${projectId}`}>Project Status</label>
                            <select
                              id={`edit-status-${projectId}`}
                              name="status"
                              value={editProject.status}
                              onChange={handleChange}
                              required
                            >
                              <option value="Active">Active</option>
                              <option value="Inactive">Inactive</option>
                            </select>
                          </div>
                        </div>

                        <div className="edit-form-actions">
                          <button type="submit" className="save-button" disabled={saving}>
                            {saving ? "Saving..." : "Save Changes"}
                          </button>
                          <button
                            type="button"
                            className="cancel-button"
                            onClick={handleCancel}
                            disabled={saving}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="manage-project-card-top">
                          <div className="manage-project-title-area">
                            <div className="manage-project-icon">📋</div>
                            <div>
                              <h3>{project.title || "Untitled Project"}</h3>
                              <span className="manage-project-type">
                                {project.projectType || "Project"}
                              </span>
                            </div>
                          </div>

                          <span
                            className={`manage-project-status ${
                              (project.status || "Active").toLowerCase() === "active"
                                ? "active"
                                : "inactive"
                            }`}
                          >
                            {project.status || "Active"}
                          </span>
                        </div>

                        <p className="manage-project-description">
                          {project.description || "No description provided."}
                        </p>

                        <div className="manage-project-skills">
                          <strong>Required Skills</strong>
                          <div className="manage-skill-tags">
                            {String(project.skills || "")
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean)
                              .map((skill, idx) => (
                                <span key={`${skill}-${idx}`}>{skill}</span>
                              ))}
                          </div>
                        </div>

                        <div className="manage-project-meta">
                          <div>
                            <span>Duration</span>
                            <strong>{project.duration || "Not specified"}</strong>
                          </div>
                          <div>
                            <span>Students Required</span>
                            <strong>{project.students || "Not specified"}</strong>
                          </div>
                          <div>
                            <span>Application Deadline</span>
                            <strong>
                              {project.deadline ? getProjectDate(project.deadline) : "Not specified"}
                            </strong>
                          </div>
                        </div>

                        <div className="manage-project-recommendations">
                          <span>AI Matching</span>
                          <div className="project-recommendation-links">
                            <Link to={`/recommended-students/${projectId}`} className="recommendation-link">
                              Find Students →
                            </Link>
                            <Link to={`/recommended-teams/${projectId}`} className="team-recommendation-link">
                              Find Teams →
                            </Link>
                          </div>
                        </div>

                        <div className="manage-project-actions">
                          <button type="button" className="edit-button" onClick={() => handleEdit(project)}>
                            ✎ Edit Project
                          </button>
                          <button type="button" className="delete-button" onClick={() => handleDelete(projectId)}>
                            Delete Project
                          </button>
                        </div>
                      </>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default ManageProjects;