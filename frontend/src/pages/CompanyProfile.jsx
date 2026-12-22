
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

function CompanyProfile() {
  const [profile, setProfile] = useState({
    companyName: "",
    email: "",
    industry: "",
    website: "",
    location: "",
    description: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch company profile from MongoDB
  useEffect(() => {
    async function fetchProfile() {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/company/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load company profile");
        }

        setProfile({
          companyName: data.companyName || "",
          email: data.email || "",
          industry: data.industry || "",
          website: data.website || "",
          location: data.location || "",
          description: data.description || ""
        });

      } catch (error) {
        console.error("Profile loading error:", error);
        alert(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setProfile({
      ...profile,
      [name]: value
    });
  }

  // Save updated profile to MongoDB
  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/company/profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            companyName: profile.companyName,
            industry: profile.industry,
            website: profile.website,
            location: profile.location,
            description: profile.description
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update profile");
      }

      setProfile({
        companyName: data.companyName || "",
        email: data.email || profile.email,
        industry: data.industry || "",
        website: data.website || "",
        location: data.location || "",
        description: data.description || ""
      });

      alert("Company profile updated successfully!");

    } catch (error) {
      console.error("Profile update error:", error);
      alert(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="dashboard">

      <aside className="sidebar">
        <h2>Company Portal</h2>

        <nav>
          <Link to="/company-dashboard">Dashboard</Link>
          <Link to="/company-profile" className="active-link">
            Company Profile
          </Link>
          <Link to="/post-project">Post Project</Link>
          <Link to="/manage-projects">My Projects</Link>
          <Link to="/applications">Applications</Link>
        </nav>

        <Link to="/logout" className="logout">Logout</Link>
      </aside>

      <main className="dashboard-content">

        <header className="dashboard-header">
          <div>
            <h1>Company Profile</h1>
            <p>Manage your company information and details.</p>
          </div>
        </header>

        <div className="profile-container company-profile-container">

          <div className="form-heading">
            <h2>Company Information</h2>
            <p>Keep your company details up to date.</p>
          </div>

          {loading ? (
            <p>Loading company profile...</p>
          ) : (
            <form onSubmit={handleSubmit} className="company-profile-form">

              <div className="form-field">
                <label>Company Name</label>
                <input
                  type="text"
                  name="companyName"
                  placeholder="Enter company name"
                  value={profile.companyName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label>Company Email</label>
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  readOnly
                />
              </div>

              <div className="form-field">
                <label>Industry Type</label>
                <input
                  type="text"
                  name="industry"
                  placeholder="Enter industry type"
                  value={profile.industry}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label>Company Website</label>
                <input
                  type="text"
                  name="website"
                  placeholder="Enter company website"
                  value={profile.website}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field">
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  placeholder="Enter company location"
                  value={profile.location}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field full-width-field">
                <label>Company Description</label>
                <textarea
                  name="description"
                  rows="4"
                  placeholder="Describe your company"
                  value={profile.description}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field full-width-field">
                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Profile"}
                </button>
              </div>

            </form>
          )}
        </div>

      </main>
    </div>
  );
}

export default CompanyProfile;
