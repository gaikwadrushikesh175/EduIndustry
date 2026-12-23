
import { useEffect, useState } from "react";
import { apiFetch } from "../api";

function Faculty() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [faculty, setFaculty] = useState([
    {
      id: 1,
      name: "Dr. Amit Kulkarni",
      email: "amit.kulkarni@college.edu",
      department: "Computer Engineering",
      expertise: "Artificial Intelligence, Machine Learning",
      projects: 4,
      status: "Available"
    },
    {
      id: 2,
      name: "Prof. Sneha Patil",
      email: "sneha.patil@college.edu",
      department: "Information Technology",
      expertise: "Web Development, React, Node.js",
      projects: 3,
      status: "Busy"
    },
    {
      id: 3,
      name: "Dr. Rajesh Sharma",
      email: "rajesh.sharma@college.edu",
      department: "Electronics Engineering",
      expertise: "IoT, Embedded Systems",
      projects: 2,
      status: "Available"
    },
    {
      id: 4,
      name: "Prof. Priya Deshmukh",
      email: "priya.deshmukh@college.edu",
      department: "Computer Engineering",
      expertise: "Data Science, Python, SQL",
      projects: 5,
      status: "Busy"
    },
    {
      id: 5,
      name: "Dr. Rahul Joshi",
      email: "rahul.joshi@college.edu",
      department: "Mechanical Engineering",
      expertise: "Automation, Robotics",
      projects: 1,
      status: "Available"
    }
  ]);

  // AI Faculty Matching
  const [aiFaculty, setAiFaculty] = useState([]);
  const [aiLoading, setAiLoading] = useState(true);
  const [aiError, setAiError] = useState("");

  const fetchAIFaculty = async () => {
    try {
      setAiLoading(true);
      setAiError("");

      const response = await apiFetch("/api/faculty-matching");

      if (!response.ok) {
        const data = await response.json();
        throw new Error(
          data.message || "Unable to fetch AI faculty recommendations."
        );
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Invalid faculty matching data.");
      }

      setAiFaculty(data);
    } catch (error) {
      setAiError(error.message);
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    fetchAIFaculty();
  }, []);

  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [modalMode, setModalMode] = useState("");
  const [formData, setFormData] = useState({});

  // Search and filter
  const filteredFaculty = faculty.filter((member) => {
    const matchesSearch =
      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.expertise.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || member.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // View faculty
  const handleView = (member) => {
    setSelectedFaculty(member);
    setModalMode("view");
  };

  // Edit faculty
  const handleEdit = (member) => {
    setSelectedFaculty(member);
    setFormData({ ...member });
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

  // Save changes (currently local UI only)
  const handleSave = (e) => {
    e.preventDefault();

    setFaculty((previous) =>
      previous.map((member) =>
        member.id === selectedFaculty.id
          ? { ...formData, projects: Number(formData.projects) }
          : member
      )
    );

    closeModal();
    alert("Faculty details updated successfully!");
  };

  // Delete faculty (currently local UI only)
  const handleDelete = (member) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${member.name}?`
    );

    if (confirmDelete) {
      setFaculty((previous) =>
        previous.filter((item) => item.id !== member.id)
      );

      alert("Faculty member deleted successfully!");
    }
  };

  // Close modal
  const closeModal = () => {
    setModalMode("");
    setSelectedFaculty(null);
    setFormData({});
  };

  return (
    <section className="content-card">

      {/* AI Faculty Matching */}
      <div className="ai-faculty-section">

        <div className="ai-faculty-heading">
          <div>
            <h2>AI Faculty Mentor Matching</h2>
            <p>
              Faculty recommendations based on project requirements
              and expertise.
            </p>
          </div>

          <span className="ai-faculty-badge">AI Powered</span>
        </div>

        {aiLoading ? (
          <p className="ai-faculty-message">
            Loading AI faculty recommendations...
          </p>
        ) : aiError ? (
          <div className="ai-faculty-error">
            <p>{aiError}</p>
            <button onClick={fetchAIFaculty}>
              Retry Connection
            </button>
          </div>
        ) : aiFaculty.length === 0 ? (
          <p className="ai-faculty-message">
            No faculty recommendations available.
          </p>
        ) : (
          <>
            <div className="ai-faculty-summary">

              <div className="ai-faculty-stat">
                <h3>{aiFaculty.length}</h3>
                <p>Faculty Evaluated</p>
              </div>

              <div className="ai-faculty-stat">
                <h3>
                  {aiFaculty.filter(
                    (member) => member.matchPercentage > 0
                  ).length}
                </h3>
                <p>Faculty with Matching Skills</p>
              </div>

              <div className="ai-faculty-stat">
                <h3>
                  {Math.max(
                    ...aiFaculty.map(
                      (member) => member.matchPercentage
                    )
                  )}%
                </h3>
                <p>Best Match</p>
              </div>

            </div>

            <h3 className="ai-faculty-subheading">
              Recommended Faculty
            </h3>

            <div className="ai-faculty-list">

              {aiFaculty.map((member, index) => (
                <div
                  className="ai-faculty-card"
                  key={member.facultyId}
                >

                  <div className="ai-faculty-card-top">

                    <div>
                      <span className="ai-faculty-rank">
                        #{index + 1} Recommendation
                      </span>

                      <h3>{member.facultyName}</h3>
                      <p>Faculty ID: {member.facultyId}</p>
                    </div>

                    <div className="ai-faculty-percentage">
                      {member.matchPercentage}%
                      <span>Match</span>
                    </div>

                  </div>

                  <div className="ai-faculty-progress">
                    <div
                      className="ai-faculty-progress-fill"
                      style={{
                        width: `${member.matchPercentage}%`
                      }}
                    />
                  </div>

                  <div className="ai-faculty-skills">
                    <strong>Matched Skills:</strong>

                    <div className="ai-faculty-tags">

                      {member.matchedSkills?.length > 0 ? (
                        member.matchedSkills.map((skill) => (
                          <span key={skill}>{skill}</span>
                        ))
                      ) : (
                        <span className="no-match">
                          No matching skills
                        </span>
                      )}

                    </div>
                  </div>

                </div>
              ))}

            </div>

            <button
              className="ai-faculty-retry"
              onClick={fetchAIFaculty}
            >
              Refresh Recommendations
            </button>
          </>
        )}

      </div>

      {/* Faculty Management */}
      <div className="section-header">
        <h2>Faculty Management</h2>
        <span>Total Faculty: {filteredFaculty.length}</span>
      </div>

      {/* Faculty Statistics */}
      <div className="student-stats">

        <div className="student-stat-box">
          <h3>{faculty.length}</h3>
          <p>Total Faculty</p>
        </div>

        <div className="student-stat-box">
          <h3>
            {faculty.filter(f => f.status === "Available").length}
          </h3>
          <p>Available Faculty</p>
        </div>

        <div className="student-stat-box">
          <h3>
            {faculty.filter(f => f.status === "Busy").length}
          </h3>
          <p>Busy Faculty</p>
        </div>

      </div>

      {/* Search and Filter */}
      <div className="student-controls">

        <input
          type="text"
          placeholder="Search by name, email, department or expertise..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Faculty</option>
          <option value="Available">Available</option>
          <option value="Busy">Busy</option>
        </select>

      </div>

      {/* Faculty Table */}
      <div className="table-container">

        <table>
          <thead>
            <tr>
              <th>Faculty Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Expertise</th>
              <th>Projects Mentored</th>
              <th>Availability</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {filteredFaculty.length > 0 ? (
              filteredFaculty.map((member) => (
                <tr key={member.id}>

                  <td>{member.name}</td>
                  <td>{member.email}</td>
                  <td>{member.department}</td>
                  <td>{member.expertise}</td>
                  <td>{member.projects}</td>

                  <td>
                    <span
                      className={`status ${
                        member.status === "Available"
                          ? "active-status"
                          : "pending-status"
                      }`}
                    >
                      {member.status}
                    </span>
                  </td>

                  <td>
                    <div className="project-actions">

                      <button
                        className="view-btn"
                        onClick={() => handleView(member)}
                      >
                        View
                      </button>

                      <button
                        className="edit-btn"
                        onClick={() => handleEdit(member)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(member)}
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
                  No faculty members found.
                </td>
              </tr>
            )}

          </tbody>
        </table>

      </div>

      {/* View and Edit Modal */}
      {modalMode && selectedFaculty && (
        <div className="project-modal-overlay">

          <div className="project-modal">

            <div className="project-modal-header">
              <h2>
                {modalMode === "view"
                  ? "Faculty Details"
                  : "Edit Faculty"}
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
                  <strong>Name:</strong> {selectedFaculty.name}
                </p>

                <p>
                  <strong>Email:</strong> {selectedFaculty.email}
                </p>

                <p>
                  <strong>Department:</strong> {selectedFaculty.department}
                </p>

                <p>
                  <strong>Expertise:</strong> {selectedFaculty.expertise}
                </p>

                <p>
                  <strong>Projects Mentored:</strong> {selectedFaculty.projects}
                </p>

                <p>
                  <strong>Availability:</strong> {selectedFaculty.status}
                </p>

                <button
                  className="edit-btn"
                  onClick={() => handleEdit(selectedFaculty)}
                >
                  Edit Faculty
                </button>

              </div>
            ) : (
              <form onSubmit={handleSave} className="project-edit-form">

                <label>Faculty Name</label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />

                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />

                <label>Department</label>
                <input
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  required
                />

                <label>Expertise</label>
                <input
                  name="expertise"
                  value={formData.expertise}
                  onChange={handleChange}
                  required
                />

                <label>Projects Mentored</label>
                <input
                  type="number"
                  name="projects"
                  min="0"
                  value={formData.projects}
                  onChange={handleChange}
                  required
                />

                <label>Availability</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option>Available</option>
                  <option>Busy</option>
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

export default Faculty;

