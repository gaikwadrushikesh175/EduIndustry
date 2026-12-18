
import { useEffect, useState } from "react";

function Students() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [modalMode, setModalMode] = useState("");
  const [formData, setFormData] = useState({});

  // Fetch students from backend
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "http://localhost:5000/api/students"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch students.");
        }

        const data = await response.json();

        const formattedStudents = data.map((student) => ({
          ...student,
          email: student.email || "",
          skills: Array.isArray(student.skills)
            ? student.skills
                .map((skill) =>
                  `${skill.name} (Level ${skill.level})`
                )
                .join(", ")
            : student.skills || "",
          status: student.status || "Active"
        }));

        setStudents(formattedStudents);
      } catch (err) {
        setError(
          "Unable to connect to the AI matching engine. Please check whether the backend is running."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  // Search and filter
  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.skills.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || student.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // View student
  const handleView = (student) => {
    setSelectedStudent(student);
    setModalMode("view");
  };

  // Edit student
  const handleEdit = (student) => {
    setSelectedStudent(student);
    setFormData({ ...student });
    setModalMode("edit");
  };

  // Update form
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Save student changes
  const handleSave = (e) => {
    e.preventDefault();

    setStudents((previous) =>
      previous.map((student) =>
        student.id === selectedStudent.id
          ? { ...formData }
          : student
      )
    );

    closeModal();
    alert("Student updated successfully!");
  };

  // Delete student
  const handleDelete = (student) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${student.name}?`
    );

    if (confirmDelete) {
      setStudents((previous) =>
        previous.filter((item) => item.id !== student.id)
      );

      alert("Student deleted successfully!");
    }
  };

  // Close modal
  const closeModal = () => {
    setModalMode("");
    setSelectedStudent(null);
    setFormData({});
  };

  return (
    <section className="content-card">

      <div className="section-header">
        <h2>Registered Students</h2>
        <span>Total Students: {filteredStudents.length}</span>
      </div>

      {/* Student Statistics */}
      <div className="student-stats">
        <div className="student-stat-box">
          <h3>{students.length}</h3>
          <p>Total Students</p>
        </div>

        <div className="student-stat-box">
          <h3>
            {students.filter(s => s.status === "Active").length}
          </h3>
          <p>Active Students</p>
        </div>

        <div className="student-stat-box">
          <h3>
            {students.filter(s => s.status === "Pending").length}
          </h3>
          <p>Pending Students</p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="student-controls">

        <input
          type="text"
          placeholder="Search by name, email or skills..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Students</option>
          <option value="Active">Active</option>
          <option value="Pending">Pending</option>
        </select>

      </div>

      {/* Students Table */}
      <div className="table-container">

        {loading ? (
          <p>Loading students...</p>
        ) : error ? (
          <p>{error}</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Technical Skills</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>{student.name}</td>
                    <td>{student.email || "Not provided"}</td>
                    <td>{student.skills || "No skills added"}</td>

                    <td>
                      <span
                        className={`status ${
                          student.status === "Active"
                            ? "active-status"
                            : "pending-status"
                        }`}
                      >
                        {student.status}
                      </span>
                    </td>

                    <td>
                      <div className="project-actions">

                        <button
                          className="view-btn"
                          onClick={() => handleView(student)}
                        >
                          View
                        </button>

                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(student)}
                        >
                          Delete
                        </button>

                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center" }}>
                    No students found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}

      </div>

      {/* View and Edit Modal */}
      {modalMode && selectedStudent && (
        <div className="project-modal-overlay">
          <div className="project-modal">

            <div className="project-modal-header">
              <h2>
                {modalMode === "view"
                  ? "Student Details"
                  : "Edit Student"}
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
                  <strong>Name:</strong> {selectedStudent.name}
                </p>

                <p>
                  <strong>Email:</strong>{" "}
                  {selectedStudent.email || "Not provided"}
                </p>

                <p>
                  <strong>Technical Skills:</strong> {selectedStudent.skills}
                </p>

                <p>
                  <strong>Interests:</strong>{" "}
                  {selectedStudent.interests?.join(", ") || "Not provided"}
                </p>

                <p>
                  <strong>Available Duration:</strong>{" "}
                  {selectedStudent.availableDurationWeeks || "Not provided"} weeks
                </p>

                <p>
                  <strong>Status:</strong> {selectedStudent.status}
                </p>

                <button
                  className="edit-btn"
                  onClick={() => handleEdit(selectedStudent)}
                >
                  Edit Student
                </button>

              </div>
            ) : (
              <form onSubmit={handleSave} className="project-edit-form">

                <label>Student Name</label>
                <input
                  name="name"
                  value={formData.name || ""}
                  onChange={handleChange}
                  required
                />

                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email || ""}
                  onChange={handleChange}
                />

                <label>Technical Skills</label>
                <input
                  name="skills"
                  value={formData.skills || ""}
                  onChange={handleChange}
                  required
                />

                <label>Status</label>
                <select
                  name="status"
                  value={formData.status || "Active"}
                  onChange={handleChange}
                >
                  <option>Active</option>
                  <option>Pending</option>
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

export default Students;
