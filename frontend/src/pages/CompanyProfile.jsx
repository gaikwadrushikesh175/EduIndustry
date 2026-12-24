
import { useState, useEffect } from "react";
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
      return {
        ...defaultProfile,
        ...JSON.parse(saved)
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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch company profile from MongoDB
  useEffect(() => {
    let cancelled = false;

    async function fetchProfile() {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          // Keep the locally saved profile available in prototype mode.
          return;
        }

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
          throw new Error(
            data.message || "Failed to load company profile"
          );
        }

        if (!cancelled) {
          const loadedProfile = {
            companyName: data.companyName || "",
            email: data.email || "",
            industry: data.industry || "",
            website: data.website || "",
            location: data.location || "",
            description: data.description || ""
          };

          setProfile(loadedProfile);

          localStorage.setItem(
            "companyProfile",
            JSON.stringify(loadedProfile)
          );
        }
      } catch (error) {
        console.error("Profile loading error:", error);

        if (!cancelled) {
          setSaveMessage(
            "Unable to load profile from server. Showing saved profile instead."
          );
          setMessageType("error");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value
    }));

    setSaveMessage("");
    setMessageType("");
  }

  // Save company profile
  async function handleSubmit(event) {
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
      const validWebsite =
        /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/.*)?$/i.test(
          updatedProfile.website
        );

      if (!validWebsite) {
        setSaveMessage("Please enter a valid company website.");
        setMessageType("error");
        return;
      }
    }

    setSaving(true);
    setSaveMessage("");
    setMessageType("");

    try {
      const token = localStorage.getItem("token");

      // Without a token, save locally for prototype preview.
      if (!token) {
        localStorage.setItem(
          "companyProfile",
          JSON.stringify(updatedProfile)
        );

        setProfile(updatedProfile);
        setSaveMessage(
          "Profile saved locally. Log in through the backend to sync with the server."
        );
        setMessageType("success");
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/company/profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            companyName: updatedProfile.companyName,
            industry: updatedProfile.industry,
            website: updatedProfile.website,
            location: updatedProfile.location,
            description: updatedProfile.description
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update company profile"
        );
      }

      const savedProfile = {
        companyName: data.companyName || updatedProfile.companyName,
        email: data.email || updatedProfile.email,
        industry: data.industry || updatedProfile.industry,
        website: data.website || updatedProfile.website,
        location: data.location || updatedProfile.location,
        description: data.description || updatedProfile.description
      };

      localStorage.setItem(
        "companyProfile",
        JSON.stringify(savedProfile)
      );

      setProfile(savedProfile);
      setSaveMessage("Company profile updated successfully!");
      setMessageType("success");
    } catch (error) {
      console.error("Profile update error:", error);
      setSaveMessage(error.message || "Unable to save profile.");
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  }

  const companyInitial =
    profile.companyName?.trim()?.charAt(0)?.toUpperCase() || "C";

  return (
    <div className="dashboard company-profile-page">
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

          {loading ? (
            <p>Loading company profile...</p>
          ) : (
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
                  readOnly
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

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}

export default CompanyProfile;
