
import { useEffect, useState } from "react";
import { apiFetch } from "../api";

function Students() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [modalMode, setModalMode] = useState("");
  const [formData, setFormData] = useState({});

  // Format student data received from backend
  const formatStudent = (student) => ({
    ...student,
    id: student._id,
    name: student.name || "",
    email: student.email || "",
    skills: Array.isArray(student.skills)
      ? student.skills
          .map((skill) =>
            typeof skill === "string" ? skill : skill.name
          )
          .join(", ")
      : student.skills || "",
    interests: Array.isArray(student.interests)
      ? student.interests
      : String(student.interests || "")
          .split(/[,;\n]/)
          .map((item) => item.trim())
          .filter(Boolean),
    status: student.status || "Active"
  });

  // Fetch students from MongoDB
  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiFetch("/api/students");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch students.");
      }

      setStudents(data.map(formatStudent));
    } catch (err) {
      setError(err.message || "Unable to load students.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Search and filter students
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

    setFormData({
      ...student,
      interests: Array.isArray(student.interests)
        ? student.interests.join(", ")
        : student.interests || ""
    });

    setModalMode("edit");
  };

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Save student changes permanently
  const handleSave = async (e) => {
    e.preventDefault();

    if (!selectedStudent) return;

    try {
      setSaving(true);
      setError("");

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        skills: formData.skills,
        interests: formData.interests,
        status: formData.status
      };

      const response = await apiFetch(
        `/api/students/${selectedStudent.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update student.");
      }

      const updatedStudent = formatStudent(data);

      setStudents((previous) =>
        previous.map((student) =>
          student.id === updatedStudent.id
            ? updatedStudent
            : student
        )
      );

      closeModal();

      alert("Student updated successfully in the database!");
    } catch (err) {
      alert(err.message || "Unable to update student.");
    } finally {
      setSaving(false);
    }
  };

  // Permanently delete student from MongoDB
  const handleDelete = async (student) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to permanently delete ${student.name}? This will also delete their applications and login account.`
    );

    if (!confirmDelete) return;

    try {
      setDeleting(true);
      setError("");

      const response = await apiFetch(
        `/api/students/${student.id}`,
        {
          method: "DELETE"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete student.");
      }

      // Update student list immediately
      setStudents((previous) =>
        previous.filter((item) => item.id !== student.id)
      );

      // Notify main dashboard to refresh its statistics
      window.dispatchEvent(new Event("students-updated"));

      if (selectedStudent?.id === student.id) {
        closeModal();
      }

      alert("Student permanently deleted successfully!");
    } catch (err) {
      alert(err.message || "Unable to delete student.");
    } finally {
      setDeleting(false);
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

      {/* Student statistics */}
      <div className="student-stats">
        <div className="student-stat-box">
          <h3>{students.length}</h3>
          <p>Total Students</p>
        </div>

        <div className="student-stat-box">
          <h3>
            {students.filter((s) => s.status === "Active").length}
          </h3>
          <p>Active Students</p>
        </div>

        <div className="student-stat-box">
          <h3>
            {students.filter((s) => s.status === "Blocked").length}
          </h3>
          <p>Blocked Students</p>
        </div>
      </div>

      {/* Search and filters */}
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
          <option value="Blocked">Blocked</option>
        </select>
      </div>

      {/* Students table */}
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
                          disabled={deleting}
                        >
                          View
                        </button>

                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(student)}
                          disabled={deleting}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(student)}
                          disabled={deleting}
                        >
                          {deleting ? "Deleting..." : "Delete"}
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

      {/* Student modal */}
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
                disabled={saving}
              >
                ×
              </button>
            </div>

            {/* View mode */}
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
                  <strong>Technical Skills:</strong>{" "}
                  {selectedStudent.skills || "Not provided"}
                </p>

                <p>
                  <strong>Interests:</strong>{" "}
                  {selectedStudent.interests.join(", ") || "Not provided"}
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
              /* Edit mode */
              <form
                onSubmit={handleSave}
                className="project-edit-form"
              >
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
                  required
                />

                <label>Technical Skills</label>
                <input
                  name="skills"
                  value={formData.skills || ""}
                  onChange={handleChange}
                  required
                />

                <label>Interests</label>
                <input
                  name="interests"
                  value={formData.interests || ""}
                  onChange={handleChange}
                />

                <label>Status</label>
                <select
                  name="status"
                  value={formData.status || "Active"}
                  onChange={handleChange}
                >
                  <option>Active</option>
                  <option>Blocked</option>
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

export default Students;
