
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch real applications from MongoDB
  useEffect(() => {
    async function fetchApplications() {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/applications",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load applications");
        }

        setApplications(Array.isArray(data) ? data : []);

      } catch (error) {
        console.error("Applications error:", error);
        alert(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchApplications();
  }, []);

  // Update application status in MongoDB
  async function updateStatus(id, status) {
    try {
      setUpdatingId(id);

      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/applications/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update application");
      }

      setApplications((previousApplications) =>
        previousApplications.map((app) =>
          app._id === id ? { ...app, status: data.status } : app
        )
      );

      alert(`Application ${status.toLowerCase()} successfully!`);

    } catch (error) {
      console.error("Status update error:", error);
      alert(error.message);
    } finally {
      setUpdatingId(null);
    }
  }

  const totalApplications = applications.length;

  const acceptedApplications = applications.filter(
    (app) => app.status === "Accepted"
  ).length;

  const rejectedApplications = applications.filter(
    (app) => app.status === "Rejected"
  ).length;

  const pendingApplications = applications.filter(
    (app) => !app.status || app.status === "Pending"
  ).length;

  return (
    <div className="dashboard">

      <aside className="sidebar">
        <h2>Company Portal</h2>

        <nav>
          <Link to="/company-dashboard">Dashboard</Link>
          <Link to="/company-profile">Company Profile</Link>
          <Link to="/post-project">Post Project</Link>
          <Link to="/manage-projects">My Projects</Link>
          <Link to="/applications" className="active-link">
            Applications
          </Link>
        </nav>

        <Link to="/logout" className="logout">Logout</Link>
      </aside>

      <main className="dashboard-content">

        <header className="dashboard-header">
          <div>
            <h1>Student Applications</h1>
            <p>Review and manage student project applications.</p>
          </div>
        </header>

        {/* Application Statistics */}

        <section className="application-stats">

          <div className="application-stat-card">
            <h3>Total Applications</h3>
            <h2>{loading ? "..." : totalApplications}</h2>
          </div>

          <div className="application-stat-card accepted-stat">
            <h3>Accepted</h3>
            <h2>{loading ? "..." : acceptedApplications}</h2>
          </div>

          <div className="application-stat-card pending-stat">
            <h3>Pending</h3>
            <h2>{loading ? "..." : pendingApplications}</h2>
          </div>

          <div className="application-stat-card rejected-stat">
            <h3>Rejected</h3>
            <h2>{loading ? "..." : rejectedApplications}</h2>
          </div>

        </section>

        {/* Application Cards */}

        <section className="applications-section">

          <h2>All Student Applications</h2>

          {loading ? (
            <p>Loading applications...</p>
          ) : applications.length === 0 ? (

            <div className="empty-state">
              <h3>No applications available</h3>
              <p>Student applications will appear here.</p>
            </div>

          ) : (

            applications.map((app) => {

              const student = app.student || {};
              const project = app.project || {};

              const name = student.name || app.name || "Student";
              const email = student.email || app.email || "Not provided";
              const college = student.college || app.college || "Not provided";

              const skills = student.skills || app.skills || "Not provided";

              const skillText = Array.isArray(skills)
                ? skills.join(", ")
                : skills;

              const status = app.status || "Pending";

              return (
                <div className="application-card-modern" key={app._id}>

                  <div className="application-details">

                    <div className="applicant-heading">
                      <div>
                        <h3>{name}</h3>
                        <p>{college}</p>
                      </div>

                      <span className={`status-badge ${status.toLowerCase()}`}>
                        {status}
                      </span>
                    </div>

                    <div className="application-info">

                      <p>
                        <strong>Email:</strong> {email}
                      </p>

                      <p>
                        <strong>College:</strong> {college}
                      </p>

                      <p>
                        <strong>Skills:</strong> {skillText}
                      </p>

                      <p>
                        <strong>Applied Project:</strong> {project.title || "Project"}
                      </p>

                    </div>

                  </div>

                  {status === "Pending" && (

                    <div className="application-actions">

                      <button
                        className="accept-button"
                        disabled={updatingId === app._id}
                        onClick={() => updateStatus(app._id, "Accepted")}
                      >
                        {updatingId === app._id ? "Updating..." : "Accept"}
                      </button>

                      <button
                        className="reject-button"
                        disabled={updatingId === app._id}
                        onClick={() => updateStatus(app._id, "Rejected")}
                      >
                        {updatingId === app._id ? "Updating..." : "Reject"}
                      </button>

                    </div>

                  )}

                </div>
              );
            })

          )}

        </section>

      </main>
    </div>
  );
}

export default Applications;
