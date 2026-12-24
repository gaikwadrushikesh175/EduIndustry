
import { useState } from "react";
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

function ManageProjects() {
  const [projects, setProjects] = useState(getProjects);
  const [editId, setEditId] = useState(null);
  const [editProject, setEditProject] = useState(emptyProject);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmDelete) return;

    try {
      const updatedProjects = projects.filter(
        (project) => String(project.id) !== String(id)
      );

      localStorage.setItem(
        "projects",
        JSON.stringify(updatedProjects)
      );

      setProjects(updatedProjects);
      setMessage("Project deleted successfully.");
      setError("");

      if (String(editId) === String(id)) {
        setEditId(null);
        setEditProject({ ...emptyProject });
      }
    } catch (err) {
      console.error("Unable to delete project:", err);
      setError("Unable to delete project. Please try again.");
      setMessage("");
    }
  }

  function handleEdit(project) {
    setEditId(project.id);

    setEditProject({
      ...emptyProject,
      ...project,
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

  function handleUpdate(event) {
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

    try {
      const updatedProjects = projects.map((project) => {
        if (String(project.id) === String(editId)) {
          return {
            ...project,
            ...updatedDetails,
            students: String(studentCount)
          };
        }

        return project;
      });

      localStorage.setItem(
        "projects",
        JSON.stringify(updatedProjects)
      );

      setProjects(updatedProjects);
      setEditId(null);
      setEditProject({ ...emptyProject });
      setMessage("Project updated successfully!");
      setError("");
    } catch (err) {
      console.error("Unable to update project:", err);
      setError("Unable to update project. Please try again.");
      setMessage("");
    }
  }

  function handleCancel() {
    setEditId(null);
    setEditProject({ ...emptyProject });
    setError("");
    setMessage("");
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

        <Link to="/" className="logout">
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

          {projects.length === 0 ? (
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

              {projects.map((project) => (
                <article
                  className="manage-project-card"
                  key={project.id}
                >

                  {String(editId) === String(project.id) ? (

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
                          <label htmlFor={`edit-title-${project.id}`}>
                            Project Title
                          </label>

                          <input
                            id={`edit-title-${project.id}`}
                            type="text"
                            name="title"
                            value={editProject.title}
                            onChange={handleChange}
                            required
                          />
                        </div>

                        <div className="form-field">
                          <label htmlFor={`edit-skills-${project.id}`}>
                            Required Skills
                          </label>

                          <input
                            id={`edit-skills-${project.id}`}
                            type="text"
                            name="skills"
                            value={editProject.skills}
                            onChange={handleChange}
                            required
                          />
                        </div>

                        <div className="form-field full-width-field">
                          <label htmlFor={`edit-description-${project.id}`}>
                            Description
                          </label>

                          <textarea
                            id={`edit-description-${project.id}`}
                            name="description"
                            rows="4"
                            value={editProject.description}
                            onChange={handleChange}
                            required
                          />
                        </div>

                        <div className="form-field">
                          <label htmlFor={`edit-duration-${project.id}`}>
                            Duration
                          </label>

                          <select
                            id={`edit-duration-${project.id}`}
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
                          <label htmlFor={`edit-type-${project.id}`}>
                            Project Type
                          </label>

                          <select
                            id={`edit-type-${project.id}`}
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
                          <label htmlFor={`edit-students-${project.id}`}>
                            Number of Students
                          </label>

                          <input
                            id={`edit-students-${project.id}`}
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
                          <label htmlFor={`edit-deadline-${project.id}`}>
                            Application Deadline
                          </label>

                          <input
                            id={`edit-deadline-${project.id}`}
                            type="date"
                            name="deadline"
                            value={editProject.deadline}
                            onChange={handleChange}
                            required
                          />
                        </div>

                        <div className="form-field">
                          <label htmlFor={`edit-status-${project.id}`}>
                            Project Status
                          </label>

                          <select
                            id={`edit-status-${project.id}`}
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
                        <button type="submit" className="save-button">
                          Save Changes
                        </button>

                        <button
                          type="button"
                          className="cancel-button"
                          onClick={handleCancel}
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
                          <strong>{project.duration || "Not specified"}</strong>
                        </div>

                        <div>
                          <span>Students Required</span>
                          <strong>{project.students || "Not specified"}</strong>
                        </div>

                        <div>
                          <span>Application Deadline</span>
                          <strong>{project.deadline || "Not specified"}</strong>
                        </div>

                      </div>

                      <div className="manage-project-recommendations">
                        <span>AI Matching</span>

                        <div className="project-recommendation-links">
                          <Link
                            to={`/recommended-students/${project.id}`}
                            className="recommendation-link"
                          >
                            Find Students →
                          </Link>

                          <Link
                            to={`/recommended-teams/${project.id}`}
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
                          onClick={() => handleDelete(project.id)}
                        >
                          Delete Project
                        </button>
                      </div>

                    </>
                  )}

                </article>
              ))}

            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default ManageProjects;
