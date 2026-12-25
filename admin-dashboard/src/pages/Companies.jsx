
import { useState, useEffect } from "react";
import { apiFetch } from "../api";

function Companies() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [selectedCompany, setSelectedCompany] = useState(null);
  const [modalMode, setModalMode] = useState("");
  const [formData, setFormData] = useState({});

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiFetch("/api/companies");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch companies.");
      }

      const formattedCompanies = data.map((company) => ({
        ...company,
        id: company._id || company.id,
        name: company.companyName || company.name || "",
        email: company.email || "",
        industry: company.industry || "",
        projects: company.projects ?? 0,
        status: company.status || "Active"
      }));

      setCompanies(formattedCompanies);
    } catch (err) {
      console.error("Companies API Error:", err);
      setError(err.message || "Unable to load companies.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const filteredCompanies = companies.filter((company) => {
    const matchesSearch =
      company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.industry.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || company.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleView = (company) => {
    setSelectedCompany(company);
    setModalMode("view");
  };

  const handleEdit = (company) => {
    setSelectedCompany(company);
    setFormData({ ...company });
    setModalMode("edit");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Save company changes to MongoDB
  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const response = await apiFetch(
        `/api/companies/${selectedCompany.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            industry: formData.industry,
            status: formData.status
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update company.");
      }

      alert("Company updated successfully!");
      closeModal();
      await fetchCompanies();
    } catch (err) {
      console.error("Update Company Error:", err);
      alert(err.message || "Unable to update company.");
    } finally {
      setSaving(false);
    }
  };

  // Permanently delete company
  const handleDelete = async (company) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to permanently delete "${company.name}"? This will also delete its projects, applications and progress records.`
    );

    if (!confirmDelete) return;

    try {
      const response = await apiFetch(
        `/api/companies/${company.id}`,
        {
          method: "DELETE"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete company.");
      }

      alert("Company deleted successfully!");
      await fetchCompanies();
    } catch (err) {
      console.error("Delete Company Error:", err);
      alert(err.message || "Unable to delete company.");
    }
  };

  const closeModal = () => {
    setModalMode("");
    setSelectedCompany(null);
    setFormData({});
  };

  if (loading) {
    return (
      <section className="content-card">
        <h2>Loading companies...</h2>
      </section>
    );
  }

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

      <div className="student-stats">
        <div className="student-stat-box">
          <h3>{companies.length}</h3>
          <p>Total Companies</p>
        </div>

        <div className="student-stat-box">
          <h3>
            {companies.filter((c) => c.status === "Active").length}
          </h3>
          <p>Active Companies</p>
        </div>

        <div className="student-stat-box">
          <h3>
            {companies.filter((c) => c.status === "Blocked").length}
          </h3>
          <p>Blocked Companies</p>
        </div>
      </div>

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
          <option value="Blocked">Blocked</option>
        </select>
      </div>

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
                  <td>{company.email || "Not provided"}</td>
                  <td>{company.industry || "Not provided"}</td>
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
                <p><strong>Company Name:</strong> {selectedCompany.name}</p>
                <p><strong>Email:</strong> {selectedCompany.email}</p>
                <p><strong>Industry:</strong> {selectedCompany.industry}</p>
                <p><strong>Projects Posted:</strong> {selectedCompany.projects}</p>
                <p><strong>Status:</strong> {selectedCompany.status}</p>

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

                <label>Projects Posted (automatically calculated)</label>
                <input
                  type="number"
                  value={formData.projects ?? 0}
                  readOnly
                />

                <label>Account Status</label>
                <select
                  name="status"
                  value={formData.status || "Active"}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Blocked">Blocked</option>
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

export default Companies;
