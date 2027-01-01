
import { useState, useEffect } from "react";
import { apiFetch } from "../api";

function Projects() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [selectedProject, setSelectedProject] = useState(null);
  const [modalMode, setModalMode] = useState("");
  const [formData, setFormData] = useState({});

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiFetch("/api/projects");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch projects.");
      }

      setProjects(
        data.map((project) => ({
          ...project,
          id: project.id || project._id,
          name: project.name || project.title || "",
          company:
            typeof project.company === "string"
              ? project.company
              : project.company?.companyName || "Not assigned",
          skills: Array.isArray(project.skills)
            ? project.skills.join(", ")
            : project.skills || "",
          duration: project.duration || "Not specified",
          difficulty: project.difficulty || "Not recorded",
          status: project.status || "Active",
          category: project.category || "Not specified"
        }))
      );
    } catch (err) {
      console.error("Projects API Error:", err);
      setError(err.message || "Unable to load projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.company.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || project.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleView = (project) => {
    setSelectedProject(project);
    setModalMode("view");
  };

  const handleEdit = (project) => {
    setSelectedProject(project);
    setFormData({ ...project });
    setModalMode("edit");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Save changes to MongoDB
  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const response = await apiFetch(
        `/api/projects/${selectedProject.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            title: formData.name,
            skills: formData.skills,
            duration: formData.duration,
            status: formData.status
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update project.");
      }

      alert("Project updated successfully!");
      closeModal();
      await fetchProjects();
    } catch (err) {
      console.error("Update Project Error:", err);
      alert(err.message || "Unable to update project.");
    } finally {
      setSaving(false);
    }
  };

  // Permanently delete project from MongoDB
  const handleDelete = async (project) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to permanently delete "${project.name}"? This will also delete its applications and progress record.`
    );

    if (!confirmDelete) return;

    try {
      const response = await apiFetch(
        `/api/projects/${project.id}`,
        {
          method: "DELETE"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete project.");
      }

      alert("Project deleted successfully!");
      await fetchProjects();
    } catch (err) {
      console.error("Delete Project Error:", err);
      alert(err.message || "Unable to delete project.");
    }
  };

  const closeModal = () => {
    setModalMode("");
    setSelectedProject(null);
    setFormData({});
  };

  return (
    <section className="content-card">
      <div className="section-header">
        <h2>Industry Projects</h2>
        <span>Total Projects: {filteredProjects.length}</span>
      </div>

      <div className="student-controls">
        <input
          type="text"
          placeholder="Search by project or company name..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Projects</option>
          <option value="Active">Active</option>
          <option value="Closed">Closed</option>
        </select>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Project Name</th>
              <th>Company</th>
              <th>Required Skills</th>
              <th>Duration</th>
              <th>Difficulty</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" style={{ textAlign: "center" }}>
                  Loading projects...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan="7" style={{ textAlign: "center" }}>
                  {error}
                  <br />
                  <button className="view-btn" onClick={fetchProjects}>
                    Try Again
                  </button>
                </td>
              </tr>
            ) : filteredProjects.length > 0 ? (
              filteredProjects.map((project) => (
                <tr key={project.id}>
                  <td>{project.name}</td>
                  <td>{project.company}</td>
                  <td>{project.skills || "Not specified"}</td>
                  <td>{project.duration}</td>
                  <td>{project.difficulty}</td>
                  <td>
                    <span
                      className={`status ${
                        project.status === "Active"
                          ? "active-status"
                          : "pending-status"
                      }`}
                    >
                      {project.status}
                    </span>
                  </td>
                  <td>
                    <div className="project-actions">
                      <button
                        className="view-btn"
                        onClick={() => handleView(project)}
                      >
                        View
                      </button>

                      <button
                        className="edit-btn"
                        onClick={() => handleEdit(project)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(project)}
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
                  No projects found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modalMode && selectedProject && (
        <div className="project-modal-overlay">
          <div className="project-modal">
            <div className="project-modal-header">
              <h2>
                {modalMode === "view" ? "Project Details" : "Edit Project"}
              </h2>

              <button className="modal-close-btn" onClick={closeModal}>
                ×
              </button>
            </div>

            {modalMode === "view" ? (
              <div className="project-details">
                <p><strong>Project Name:</strong> {selectedProject.name}</p>
                <p><strong>Company:</strong> {selectedProject.company}</p>
                <p><strong>Required Skills:</strong> {selectedProject.skills}</p>
                <p><strong>Duration:</strong> {selectedProject.duration}</p>
                <p><strong>Difficulty:</strong> {selectedProject.difficulty}</p>
                <p><strong>Status:</strong> {selectedProject.status}</p>
                <p><strong>Category:</strong> {selectedProject.category}</p>

                <button
                  className="edit-btn"
                  onClick={() => handleEdit(selectedProject)}
                >
                  Edit Project
                </button>
              </div>
            ) : (
              <form onSubmit={handleSave} className="project-edit-form">
                <label>Project Name</label>
                <input
                  name="name"
                  value={formData.name || ""}
                  onChange={handleChange}
                  required
                />

                <label>Company (read-only)</label>
                <input value={formData.company || ""} readOnly />

                <label>Required Skills</label>
                <input
                  name="skills"
                  value={formData.skills || ""}
                  onChange={handleChange}
                  required
                />

                <label>Duration</label>
                <input
                  name="duration"
                  value={formData.duration || ""}
                  onChange={handleChange}
                  required
                />

                <label>Status</label>
                <select
                  name="status"
                  value={formData.status || "Active"}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Closed">Closed</option>
                </select>

                <div className="project-modal-actions">
                  <button
                    type="submit"
                    className="save-btn"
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
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default Projects;
