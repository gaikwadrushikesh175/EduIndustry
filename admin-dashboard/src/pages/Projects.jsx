
import { useState, useEffect } from "react";

function Projects() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedProject, setSelectedProject] = useState(null);
  const [modalMode, setModalMode] = useState("");
  const [formData, setFormData] = useState({});

  // Fetch projects from backend
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/projects");

        if (!response.ok) {
          throw new Error("Failed to fetch projects.");
        }

        const data = await response.json();
        setProjects(data);
      } catch (err) {
        setError(err.message || "Unable to connect to backend.");
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  // Search and filter
  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.company.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || project.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // View project
  const handleView = (project) => {
    setSelectedProject(project);
    setModalMode("view");
  };

  // Open edit form
  const handleEdit = (project) => {
    setSelectedProject(project);
    setFormData({ ...project });
    setModalMode("edit");
  };

  // Update form fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Save edited project
  const handleSave = (e) => {
    e.preventDefault();

    setProjects((previous) =>
      previous.map((project) =>
        project.id === selectedProject.id
          ? { ...formData }
          : project
      )
    );

    setModalMode("");
    setSelectedProject(null);
    alert("Project updated successfully!");
  };

  // Delete project
  const handleDelete = (project) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${project.name}"?`
    );

    if (confirmDelete) {
      setProjects((previous) =>
        previous.filter((item) => item.id !== project.id)
      );

      alert("Project deleted successfully!");
    }
  };

  // Close modal
  const closeModal = () => {
    setModalMode("");
    setSelectedProject(null);
  };

  return (
    <section className="content-card">

      <div className="section-header">
        <h2>Industry Projects</h2>
        <span>Total Projects: {filteredProjects.length}</span>
      </div>

      {/* Search and Filter */}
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
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
        </select>

      </div>

      {/* Projects Table */}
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
                </td>
              </tr>
            ) : filteredProjects.length > 0 ? (
              filteredProjects.map((project) => (
                <tr key={project.id}>
                  <td>{project.name}</td>
                  <td>{project.company}</td>
                  <td>{project.skills}</td>
                  <td>{project.duration}</td>
                  <td>{project.difficulty}</td>

                  <td>
                    <span
                      className={`status ${
                        project.status === "Active"
                          ? "active-status"
                          : project.status === "Completed"
                          ? "completed-status"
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

      {/* View and Edit Modal */}
      {modalMode && selectedProject && (
        <div className="project-modal-overlay">
          <div className="project-modal">

            <div className="project-modal-header">
              <h2>
                {modalMode === "view"
                  ? "Project Details"
                  : "Edit Project"}
              </h2>

              <button
                className="modal-close-btn"
                onClick={closeModal}
              >
                ×
              </button>
            </div>

            {modalMode === "view" ? (
              <div className="project-details">

                <p>
                  <strong>Project Name:</strong> {selectedProject.name}
                </p>

                <p>
                  <strong>Company:</strong> {selectedProject.company}
                </p>

                <p>
                  <strong>Required Skills:</strong> {selectedProject.skills}
                </p>

                <p>
                  <strong>Duration:</strong> {selectedProject.duration}
                </p>

                <p>
                  <strong>Difficulty:</strong> {selectedProject.difficulty}
                </p>

                <p>
                  <strong>Status:</strong> {selectedProject.status}
                </p>

                <p>
                  <strong>Category:</strong> {selectedProject.category}
                </p>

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

                <label>Company</label>
                <input
                  name="company"
                  value={formData.company || ""}
                  onChange={handleChange}
                  required
                />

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

                <label>Difficulty</label>
                <select
                  name="difficulty"
                  value={formData.difficulty || "Intermediate"}
                  onChange={handleChange}
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>

                <label>Status</label>
                <select
                  name="status"
                  value={formData.status || "Active"}
                  onChange={handleChange}
                >
                  <option>Active</option>
                  <option>Pending</option>
                  <option>Completed</option>
                </select>

                <div className="project-modal-actions">
                  <button type="submit" className="save-btn">
                    Save Changes
                  </button>

                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={closeModal}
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
