
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

function ManageProjects() {
  const [projects, setProjects] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [editProject, setEditProject] = useState({
    title: "",
    description: "",
    skills: "",
    duration: "",
    projectType: "",
    students: "",
    deadline: ""
  });

  // Fetch company projects from MongoDB
  useEffect(() => {
    async function fetchProjects() {
      try {
        const token = localStorage.getItem("token");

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

        setProjects(Array.isArray(data) ? data : data.projects || []);

      } catch (error) {
        console.error("Fetch projects error:", error);
        alert(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, []);

  // Delete project from MongoDB
  async function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");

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

      setProjects((previousProjects) =>
        previousProjects.filter((project) => project._id !== id)
      );

      alert("Project deleted successfully!");

    } catch (error) {
      console.error("Delete project error:", error);
      alert(error.message);
    }
  }

  // Open edit form
  function handleEdit(project) {
    setEditId(project._id);

    setEditProject({
      title: project.title || "",
      description: project.description || "",
      skills: project.skills || "",
      duration: project.duration || "",
      projectType: project.projectType || "",
      students: project.students || "",
      deadline: project.deadline
        ? new Date(project.deadline).toISOString().split("T")[0]
        : ""
    });
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setEditProject({
      ...editProject,
      [name]: value
    });
  }

  // Update project in MongoDB
  async function handleUpdate(event) {
    event.preventDefault();

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/projects/${editId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            ...editProject,
            students: Number(editProject.students)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update project");
      }

      const updatedProject = data.project || data;

      setProjects((previousProjects) =>
        previousProjects.map((project) =>
          project._id === editId
            ? { ...project, ...updatedProject }
            : project
        )
      );

      setEditId(null);
      alert("Project updated successfully!");

    } catch (error) {
      console.error("Update project error:", error);
      alert(error.message);
    }
  }

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>Company Portal</h2>

        <nav>
          <Link to="/company-dashboard">Dashboard</Link>
          <Link to="/company-profile">Company Profile</Link>
          <Link to="/post-project">Post Project</Link>
          <Link to="/manage-projects" className="active-link">My Projects</Link>
          <Link to="/applications">Applications</Link>
        </nav>

        <Link to="/logout" className="logout">Logout</Link>
      </aside>

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <h1>My Projects</h1>
            <p>View, edit and manage your posted projects.</p>
          </div>

          <Link to="/post-project" className="profile-link">
            + Post New Project
          </Link>
        </header>

        <div className="dashboard-section manage-projects-section">
          <h2>All Posted Projects</h2>

          {loading ? (
            <p>Loading projects...</p>
          ) : projects.length === 0 ? (
            <div className="empty-state">
              <h3>No projects posted yet</h3>
              <p>Post a project to start receiving student applications.</p>
              <Link to="/post-project" className="primary-button">
                Post New Project
              </Link>
            </div>
          ) : (
            projects.map((project) => (
              <div className="manage-project-card" key={project._id}>
                {editId === project._id ? (
                  <form onSubmit={handleUpdate} className="manage-edit-form">
                    <h3>Edit Project</h3>

                    <div className="edit-form-grid">
                      <div className="form-field">
                        <label>Project Title</label>
                        <input
                          type="text"
                          name="title"
                          value={editProject.title}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="form-field">
                        <label>Required Skills</label>
                        <input
                          type="text"
                          name="skills"
                          value={editProject.skills}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="form-field full-width-field">
                        <label>Description</label>
                        <textarea
                          name="description"
                          rows="3"
                          value={editProject.description}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="form-field">
                        <label>Duration</label>
                        <select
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
                        <label>Project Type</label>
                        <select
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
                        <label>Number of Students</label>
                        <input
                          type="number"
                          name="students"
                          min="1"
                          value={editProject.students}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="form-field">
                        <label>Application Deadline</label>
                        <input
                          type="date"
                          name="deadline"
                          value={editProject.deadline}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="edit-form-actions">
                      <button type="submit" className="save-button">
                        Save Changes
                      </button>

                      <button
                        type="button"
                        className="cancel-button"
                        onClick={() => setEditId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="project-details">
                      <h3>{project.title}</h3>

                      <p>{project.description}</p>
                      <p><strong>Skills:</strong> {project.skills}</p>
                      <p><strong>Duration:</strong> {project.duration}</p>
                      <p><strong>Type:</strong> {project.projectType}</p>
                      <p><strong>Students:</strong> {project.students}</p>
                      <p>
                        <strong>Deadline:</strong>{" "}
                        {project.deadline
                          ? new Date(project.deadline).toLocaleDateString()
                          : "Not specified"}
                      </p>
                      <p>
                        <strong>Status:</strong>{" "}
                        <span className="project-status">
                          {project.status || "Active"}
                        </span>
                      </p>

                      <div className="project-recommendation-links">
                        <Link
                          to={`/recommended-students/${project._id}`}
                          className="recommendation-link"
                        >
                          Find Recommended Students
                        </Link>

                        <Link
                          to={`/recommended-teams/${project._id}`}
                          className="team-recommendation-link"
                        >
                          Find Recommended Teams
                        </Link>
                      </div>
                    </div>

                    <div className="project-actions">
                      <button
                        type="button"
                        className="edit-button"
                        onClick={() => handleEdit(project)}
                      >
                        Edit Project
                      </button>

                      <button
                        type="button"
                        className="delete-button"
                        onClick={() => handleDelete(project._id)}
                      >
                        Delete Project
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

export default ManageProjects;
