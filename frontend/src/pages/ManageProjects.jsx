
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const emptyProject = {
  title: "",
  description: "",
  skills: "",
  duration: "",
  projectType: "",
  students: "",
  deadline: "",
  status: "Active"
};

function getProjects() {
  try {
    const savedProjects = localStorage.getItem("projects");

    if (!savedProjects) return [];

    const parsedProjects = JSON.parse(savedProjects);

    return Array.isArray(parsedProjects) ? parsedProjects : [];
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

  if (Number.isNaN(date.getTime())) {
    return String(deadline).slice(0, 10);
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function ManageProjects() {
  const [projects, setProjects] = useState(getProjects);
  const [editId, setEditId] = useState(null);
  const [editProject, setEditProject] = useState({ ...emptyProject });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load company projects
  useEffect(() => {
    async function fetchProjects() {
      const token = localStorage.getItem("token");

      // Prototype mode: use localStorage
      if (!token) {
        setProjects(getProjects());
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:5000/api/projects/mine",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load projects");
        }

        const loadedProjects = Array.isArray(data)
          ? data
          : data.projects || [];

        setProjects(loadedProjects);

        localStorage.setItem(
          "projects",
          JSON.stringify(loadedProjects)
        );
      } catch (error) {
        console.error("Fetch projects error:", error);
        setError(error.message || "Unable to load projects.");
        setProjects(getProjects());
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, []);

  // Delete project
  async function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmDelete) return;

    const token = localStorage.getItem("token");

    try {
      if (token) {
        const response = await fetch(
          `http://localhost:5000/api/projects/${id}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to delete project");
        }
      }

      const updatedProjects = projects.filter(
        (project) =>
          String(project._id || project.id) !== String(id)
      );

      setProjects(updatedProjects);

      localStorage.setItem(
        "projects",
        JSON.stringify(updatedProjects)
      );

      setMessage("Project deleted successfully.");
      setError("");

      if (String(editId) === String(id)) {
        setEditId(null);
        setEditProject({ ...emptyProject });
      }
    } catch (error) {
      console.error("Delete project error:", error);
      setError(error.message || "Unable to delete project.");
      setMessage("");
    }
  }

  // Open edit form
  function handleEdit(project) {
    setEditId(project._id || project.id);

    setEditProject({
      ...emptyProject,
      ...project,
      students: String(project.students ?? ""),
      deadline: getProjectDate(project.deadline),
      status: project.status || "Active"
    });

    setMessage("");
    setError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setEditProject((previous) => ({
      ...previous,
      [name]: value
    }));

    setMessage("");
    setError("");
  }

  // Update project
  async function handleUpdate(event) {
    event.preventDefault();

    const updatedDetails = {
      ...editProject,
      title: editProject.title.trim(),
      description: editProject.description.trim(),
      skills: editProject.skills.trim(),
      students: String(editProject.students).trim()
    };

    if (
      !updatedDetails.title ||
      !updatedDetails.description ||
      !updatedDetails.skills ||
      !updatedDetails.duration ||
      !updatedDetails.projectType ||
      !updatedDetails.students ||
      !updatedDetails.deadline
    ) {
      setError("Please complete all required project details.");
      setMessage("");
      return;
    }

    const studentCount = Number(updatedDetails.students);

    if (
      !Number.isInteger(studentCount) ||
      studentCount < 1 ||
      studentCount > 100
    ) {
      setError("Students required must be between 1 and 100.");
      setMessage("");
      return;
    }

    if (updatedDetails.deadline < getTodayDate()) {
      setError("Application deadline cannot be in the past.");
      setMessage("");
      return;
    }

    const token = localStorage.getItem("token");

    setSaving(true);
    setMessage("");
    setError("");

    try {
      let updatedProject = {
        ...updatedDetails,
        students: String(studentCount)
      };

      // Update through backend when authenticated
      if (token) {
        const response = await fetch(
          `http://localhost:5000/api/projects/${editId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              ...updatedDetails,
              students: studentCount
            })
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to update project");
        }

        updatedProject = {
          ...updatedProject,
          ...(data.project || data)
        };
      }

      const updatedProjects = projects.map((project) => {
        const projectId = project._id || project.id;

        if (String(projectId) === String(editId)) {
          return {
            ...project,
            ...updatedProject
          };
        }

        return project;
      });

      setProjects(updatedProjects);

      localStorage.setItem(
        "projects",
        JSON.stringify(updatedProjects)
      );

      setEditId(null);
      setEditProject({ ...emptyProject });
      setMessage(
        token
          ? "Project updated successfully!"
          : "Project updated successfully in local storage."
      );
      setError("");
    } catch (error) {
      console.error("Update project error:", error);
      setError(error.message || "Unable to update project.");
      setMessage("");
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

  const activeProjects = projects.filter(
    (project) => (project.status || "Active") === "Active"
  ).length;

  const totalOpportunities = projects.reduce(
    (total, project) => total + (Number(project.students) || 0),
    0
  );

  return (
    <div className="dashboard manage-projects-page">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>Company Portal</h2>

        <nav>
          <Link to="/company-dashboard">Dashboard</Link>
          <Link to="/company-profile">Company Profile</Link>
          <Link to="/post-project">Post Project</Link>

          <Link to="/manage-projects" className="active-link">
            My Projects
          </Link>

          <Link to="/applications">Applications</Link>
        </nav>

        <Link to="/" className="logout" onClick={handleLogout}>
          Logout
        </Link>
      </aside>

      {/* Main Content */}
      <main className="dashboard-content manage-projects-content">

        <header className="dashboard-header manage-projects-header">
          <div>
            <span className="manage-projects-eyebrow">
              PROJECT MANAGEMENT
            </span>

            <h1>My Projects</h1>

            <p>
              View, update and manage your company's posted projects.
            </p>
          </div>

          <Link to="/post-project" className="profile-link">
            + Post New Project
          </Link>
        </header>

        {/* Project Statistics */}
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

        {/* Messages */}
        {message && (
          <p className="manage-projects-message success" role="status">
            ✓ {message}
          </p>
        )}

        {error && (
          <p className="manage-projects-message error" role="alert">
            {error}
          </p>
        )}

        {/* Projects */}
        <section className="dashboard-section manage-projects-section">

          <div className="manage-projects-section-heading">
            <div>
              <h2>All Posted Projects</h2>
              <p>Manage your project listings and AI recommendations.</p>
            </div>

            <span className="manage-project-count">
              {projects.length} {projects.length === 1 ? "Project" : "Projects"}
            </span>
          </div>

          {loading ? (
            <p>Loading projects...</p>
          ) : projects.length === 0 ? (
            <div className="empty-state manage-projects-empty">
              <div className="manage-empty-icon">📂</div>

              <h3>No projects posted yet</h3>

              <p>
                Create your first project to start connecting with talented
                students.
              </p>

              <Link to="/post-project" className="primary-button">
                + Post New Project
              </Link>
            </div>
          ) : (
            <div className="manage-projects-list">

              {projects.map((project) => {
                const projectId = project._id || project.id;

                return (
                  <article
                    className="manage-project-card"
                    key={projectId}
                  >

                    {String(editId) === String(projectId) ? (

                      /* Edit Form */
                      <form
                        onSubmit={handleUpdate}
                        className="manage-edit-form"
                      >

                        <div className="manage-edit-heading">
                          <div>
                            <span className="manage-projects-eyebrow">
                              PROJECT SETTINGS
                            </span>

                            <h3>Edit Project Details</h3>
                          </div>

                          <button
                            type="button"
                            className="manage-cancel-top"
                            onClick={handleCancel}
                          >
                            ✕
                          </button>
                        </div>

                        <div className="edit-form-grid">

                          <div className="form-field">
                            <label htmlFor={`edit-title-${projectId}`}>
                              Project Title
                            </label>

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
                            <label htmlFor={`edit-skills-${projectId}`}>
                              Required Skills
                            </label>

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
                            <label htmlFor={`edit-description-${projectId}`}>
                              Description
                            </label>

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
                            <label htmlFor={`edit-duration-${projectId}`}>
                              Duration
                            </label>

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
                            <label htmlFor={`edit-type-${projectId}`}>
                              Project Type
                            </label>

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
                            <label htmlFor={`edit-students-${projectId}`}>
                              Number of Students
                            </label>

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
                            <label htmlFor={`edit-deadline-${projectId}`}>
                              Application Deadline
                            </label>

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
                            <label htmlFor={`edit-status-${projectId}`}>
                              Project Status
                            </label>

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
                          <button
                            type="submit"
                            className="save-button"
                            disabled={saving}
                          >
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

                      /* Project Display Card */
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
                              .map((skill) => skill.trim())
                              .filter(Boolean)
                              .map((skill, index) => (
                                <span key={`${skill}-${index}`}>
                                  {skill}
                                </span>
                              ))}
                          </div>
                        </div>

                        <div className="manage-project-meta">

                          <div>
                            <span>Duration</span>
                            <strong>
                              {project.duration || "Not specified"}
                            </strong>
                          </div>

                          <div>
                            <span>Students Required</span>
                            <strong>
                              {project.students || "Not specified"}
                            </strong>
                          </div>

                          <div>
                            <span>Application Deadline</span>
                            <strong>
                              {project.deadline
                                ? getProjectDate(project.deadline)
                                : "Not specified"}
                            </strong>
                          </div>

                        </div>

                        <div className="manage-project-recommendations">
                          <span>AI Matching</span>

                          <div className="project-recommendation-links">
                            <Link
                              to={`/recommended-students/${projectId}`}
                              className="recommendation-link"
                            >
                              Find Students →
                            </Link>

                            <Link
                              to={`/recommended-teams/${projectId}`}
                              className="team-recommendation-link"
                            >
                              Find Teams →
                            </Link>
                          </div>
                        </div>

                        <div className="manage-project-actions">
                          <button
                            type="button"
                            className="edit-button"
                            onClick={() => handleEdit(project)}
                          >
                            ✎ Edit Project
                          </button>

                          <button
                            type="button"
                            className="delete-button"
                            onClick={() => handleDelete(projectId)}
                          >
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
