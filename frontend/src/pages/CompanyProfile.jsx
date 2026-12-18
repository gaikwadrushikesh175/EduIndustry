
import { useState } from "react";
import { Link } from "react-router-dom";

function CompanyProfile() {
  const [profile, setProfile] = useState(() => {
    return JSON.parse(localStorage.getItem("companyProfile")) || {
      companyName: "Tech Solutions Pvt Ltd",
      email: "company@example.com",
      industry: "Information Technology",
      website: "www.example.com",
      location: "Pune, Maharashtra",
      description: "We provide software development solutions."
    };
  });

  function handleChange(event) {
    const { name, value } = event.target;

    setProfile({
      ...profile,
      [name]: value
    });
  }

  function handleSubmit(event) {
    event.preventDefault();

    localStorage.setItem(
      "companyProfile",
      JSON.stringify(profile)
    );

    alert("Company profile updated successfully!");
  }

  return (
    <div className="dashboard">

      <aside className="sidebar">
        <h2>Company Portal</h2>

        <nav>
          <Link to="/company-dashboard">Dashboard</Link>
          <Link to="/company-profile" className="active-link">Company Profile</Link>
          <Link to="/post-project">Post Project</Link>
          <Link to="/manage-projects">My Projects</Link>
          <Link to="/applications">Applications</Link>
        </nav>

        <Link to="/" className="logout">Logout</Link>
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
                placeholder="Enter company email"
                value={profile.email}
                onChange={handleChange}
                required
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
              <button type="submit" className="primary-button">
                Save Profile
              </button>
            </div>

          </form>
        </div>

      </main>
    </div>
  );
}

export default CompanyProfile;
