
import { useState } from "react";
import { Link } from "react-router-dom";

const defaultProfile = {
  companyName: "Tech Solutions Pvt Ltd",
  email: "company@example.com",
  industry: "Information Technology",
  website: "www.example.com",
  location: "Pune, Maharashtra",
  description: "We provide software development solutions."
};

function getCompanyProfile() {
  try {
    const saved = localStorage.getItem("companyProfile");

    if (saved) {
      const parsed = JSON.parse(saved);

      return {
        ...defaultProfile,
        ...parsed
      };
    }
  } catch (error) {
    console.error("Unable to load company profile:", error);
  }

  return defaultProfile;
}

function CompanyProfile() {
  const [profile, setProfile] = useState(getCompanyProfile);
  const [saveMessage, setSaveMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value
    }));

    setSaveMessage("");
    setMessageType("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    const updatedProfile = {
      companyName: profile.companyName.trim(),
      email: profile.email.trim(),
      industry: profile.industry.trim(),
      website: profile.website.trim(),
      location: profile.location.trim(),
      description: profile.description.trim()
    };

    if (!updatedProfile.companyName) {
      setSaveMessage("Please enter a valid company name.");
      setMessageType("error");
      return;
    }

    if (updatedProfile.website) {
      const website = updatedProfile.website;

      const validWebsite =
        /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/.*)?$/i.test(website);

      if (!validWebsite) {
        setSaveMessage("Please enter a valid company website.");
        setMessageType("error");
        return;
      }
    }

    try {
      localStorage.setItem(
        "companyProfile",
        JSON.stringify(updatedProfile)
      );

      setProfile(updatedProfile);
      setSaveMessage("Company profile saved successfully!");
      setMessageType("success");
    } catch (error) {
      console.error("Unable to save company profile:", error);
      setSaveMessage("Unable to save profile. Please try again.");
      setMessageType("error");
    }
  }

  const companyInitial =
    profile.companyName?.trim()?.charAt(0)?.toUpperCase() || "C";

  return (
    <div className="dashboard company-profile-page">

      {/* Sidebar */}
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

        <Link to="/" className="logout">
          Logout
        </Link>
      </aside>

      {/* Main Content */}
      <main className="dashboard-content company-profile-content">

        <header className="dashboard-header company-profile-header">
          <div>
            <span className="company-profile-eyebrow">
              COMPANY WORKSPACE
            </span>

            <h1>Company Profile</h1>

            <p>
              Manage your company information and maintain an updated
              professional profile.
            </p>
          </div>
        </header>

        {/* Company Identity Card */}
        <section className="company-profile-summary">

          <div className="company-profile-avatar">
            {companyInitial}
          </div>

          <div className="company-profile-summary-info">
            <h2>{profile.companyName || "Your Company"}</h2>

            <p>
              {profile.industry || "Industry not specified"}
            </p>

            <span>
              📍 {profile.location || "Location not specified"}
            </span>
          </div>

          <span className="company-profile-label">
            Company Account
          </span>

        </section>

        {/* Profile Form */}
        <section className="profile-container company-profile-container">

          <div className="form-heading">
            <span className="company-profile-eyebrow">
              PROFILE DETAILS
            </span>

            <h2>Company Information</h2>

            <p>
              Keep your company details accurate and up to date.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="company-profile-form"
          >

            <div className="form-field">
              <label htmlFor="companyName">
                Company Name <span>*</span>
              </label>

              <input
                id="companyName"
                type="text"
                name="companyName"
                placeholder="Enter company name"
                value={profile.companyName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="email">
                Company Email <span>*</span>
              </label>

              <input
                id="email"
                type="email"
                name="email"
                placeholder="Enter company email"
                value={profile.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="industry">
                Industry Type <span>*</span>
              </label>

              <input
                id="industry"
                type="text"
                name="industry"
                placeholder="e.g. Information Technology"
                value={profile.industry}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="website">
                Company Website
              </label>

              <input
                id="website"
                type="text"
                name="website"
                placeholder="e.g. www.example.com"
                value={profile.website}
                onChange={handleChange}
              />
            </div>

            <div className="form-field full-width-field">
              <label htmlFor="location">
                Company Location
              </label>

              <input
                id="location"
                type="text"
                name="location"
                placeholder="e.g. Pune, Maharashtra"
                value={profile.location}
                onChange={handleChange}
              />
            </div>

            <div className="form-field full-width-field">
              <label htmlFor="description">
                Company Description
              </label>

              <textarea
                id="description"
                name="description"
                rows="5"
                placeholder="Describe your company, services and expertise..."
                value={profile.description}
                onChange={handleChange}
              />

              <small className="company-profile-helper">
                Briefly introduce your company and the work you do.
              </small>
            </div>

            <div className="company-profile-form-footer">

              {saveMessage && (
                <p
                  className={`company-profile-save-message ${messageType}`}
                  role="status"
                >
                  {saveMessage}
                </p>
              )}

              <button type="submit" className="primary-button">
                Save Changes
              </button>

            </div>

          </form>

        </section>

      </main>
    </div>
  );
}

export default CompanyProfile;
