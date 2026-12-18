
import { useState, useEffect } from "react";

function Companies() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCompany, setSelectedCompany] = useState(null);
  const [modalMode, setModalMode] = useState("");
  const [formData, setFormData] = useState({});

  // Fetch companies from backend
  const fetchCompanies = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "http://localhost:5000/api/companies"
      );

      if (!response.ok) {
        throw new Error("Unable to fetch companies");
      }

      const data = await response.json();
      setCompanies(data);

    } catch (err) {
      console.error("Companies API Error:", err);
      setError("Unable to connect to AI matching engine.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  // Search and filter
  const filteredCompanies = companies.filter((company) => {
    const matchesSearch =
      company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.industry.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || company.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // View company
  const handleView = (company) => {
    setSelectedCompany(company);
    setModalMode("view");
  };

  // Edit company
  const handleEdit = (company) => {
    setSelectedCompany(company);
    setFormData({ ...company });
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

  // Save changes
  const handleSave = (e) => {
    e.preventDefault();

    setCompanies((previous) =>
      previous.map((company) =>
        company.id === selectedCompany.id
          ? { ...formData, projects: Number(formData.projects) }
          : company
      )
    );

    closeModal();
    alert("Company updated successfully!");
  };

  // Delete company
  const handleDelete = (company) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${company.name}?`
    );

    if (confirmDelete) {
      setCompanies((previous) =>
        previous.filter((item) => item.id !== company.id)
      );

      alert("Company deleted successfully!");
    }
  };

  // Close modal
  const closeModal = () => {
    setModalMode("");
    setSelectedCompany(null);
    setFormData({});
  };

  // Loading state
  if (loading) {
    return (
      <section className="content-card">
        <h2>Loading companies...</h2>
      </section>
    );
  }

  // Error state
  if (error) {
    return (
      <section className="content-card">
        <h2>Companies</h2>
        <p>{error}</p>
        <button className="view-btn" onClick={fetchCompanies}>
          Try Again
        </button>
      </section>
    );
  }

  return (
    <section className="content-card">

      <div className="section-header">
        <h2>Registered Companies</h2>
        <span>Total Companies: {filteredCompanies.length}</span>
      </div>

      {/* Company Statistics */}
      <div className="student-stats">

        <div className="student-stat-box">
          <h3>{companies.length}</h3>
          <p>Total Companies</p>
        </div>

        <div className="student-stat-box">
          <h3>
            {companies.filter(c => c.status === "Active").length}
          </h3>
          <p>Active Companies</p>
        </div>

        <div className="student-stat-box">
          <h3>
            {companies.filter(c => c.status === "Pending").length}
          </h3>
          <p>Pending Companies</p>
        </div>

      </div>

      {/* Search and Filter */}
      <div className="student-controls">

        <input
          type="text"
          placeholder="Search by company, email or industry..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Companies</option>
          <option value="Active">Active</option>
          <option value="Pending">Pending</option>
        </select>

      </div>

      {/* Companies Table */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Company Name</th>
              <th>Email</th>
              <th>Industry</th>
              <th>Projects Posted</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredCompanies.length > 0 ? (
              filteredCompanies.map((company) => (
                <tr key={company.id}>
                  <td>{company.name}</td>
                  <td>{company.email}</td>
                  <td>{company.industry}</td>
                  <td>{company.projects}</td>

                  <td>
                    <span
                      className={`status ${
                        company.status === "Active"
                          ? "active-status"
                          : "pending-status"
                      }`}
                    >
                      {company.status}
                    </span>
                  </td>

                  <td>
                    <div className="project-actions">

                      <button
                        className="view-btn"
                        onClick={() => handleView(company)}
                      >
                        View
                      </button>

                      <button
                        className="edit-btn"
                        onClick={() => handleEdit(company)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(company)}
                      >
                        Delete
                      </button>

                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" style={{ textAlign: "center" }}>
                  No companies found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* View and Edit Modal */}
      {modalMode && selectedCompany && (
        <div className="project-modal-overlay">
          <div className="project-modal">

            <div className="project-modal-header">
              <h2>
                {modalMode === "view"
                  ? "Company Details"
                  : "Edit Company"}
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
                  <strong>Company Name:</strong> {selectedCompany.name}
                </p>

                <p>
                  <strong>Email:</strong> {selectedCompany.email}
                </p>

                <p>
                  <strong>Industry:</strong> {selectedCompany.industry}
                </p>

                <p>
                  <strong>Projects Posted:</strong> {selectedCompany.projects}
                </p>

                <p>
                  <strong>Status:</strong> {selectedCompany.status}
                </p>

                <button
                  className="edit-btn"
                  onClick={() => handleEdit(selectedCompany)}
                >
                  Edit Company
                </button>

              </div>
            ) : (
              <form onSubmit={handleSave} className="project-edit-form">

                <label>Company Name</label>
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

                <label>Industry</label>
                <input
                  name="industry"
                  value={formData.industry || ""}
                  onChange={handleChange}
                  required
                />

                <label>Projects Posted</label>
                <input
                  type="number"
                  name="projects"
                  min="0"
                  value={formData.projects ?? ""}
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

export default Companies;
