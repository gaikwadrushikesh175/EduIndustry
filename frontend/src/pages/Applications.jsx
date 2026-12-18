
import { useState } from "react";
import { Link } from "react-router-dom";

const initialApplications = [
  {
    id: 1,
    name: "Rahul Patil",
    email: "rahul@gmail.com",
    college: "PICT Pune",
    skills: "React, JavaScript, HTML, CSS",
    project: "E-commerce Website"
  },
  {
    id: 2,
    name: "Priya Sharma",
    email: "priya@gmail.com",
    college: "COEP Pune",
    skills: "Python, Machine Learning",
    project: "AI Chatbot"
  },
  {
    id: 3,
    name: "Amit Deshmukh",
    email: "amit@gmail.com",
    college: "VIT Pune",
    skills: "Node.js, MongoDB, Express",
    project: "Student Portal"
  }
];

function Applications() {
  const [applications, setApplications] = useState(() => {
    const saved = localStorage.getItem("applications");
    return saved ? JSON.parse(saved) : initialApplications;
  });

  function updateStatus(id, status) {
    const updatedApplications = applications.map((app) =>
      app.id === id ? { ...app, status } : app
    );

    setApplications(updatedApplications);

    localStorage.setItem(
      "applications",
      JSON.stringify(updatedApplications)
    );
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

        <Link to="/" className="logout">Logout</Link>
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
            <h2>{totalApplications}</h2>
          </div>

          <div className="application-stat-card accepted-stat">
            <h3>Accepted</h3>
            <h2>{acceptedApplications}</h2>
          </div>

          <div className="application-stat-card pending-stat">
            <h3>Pending</h3>
            <h2>{pendingApplications}</h2>
          </div>

          <div className="application-stat-card rejected-stat">
            <h3>Rejected</h3>
            <h2>{rejectedApplications}</h2>
          </div>

        </section>

        {/* Application Cards */}

        <section className="applications-section">

          <h2>All Student Applications</h2>

          {applications.length === 0 ? (
            <div className="empty-state">
              <h3>No applications available</h3>
              <p>Student applications will appear here.</p>
            </div>
          ) : (

            applications.map((app) => (

              <div className="application-card-modern" key={app.id}>

                <div className="application-details">

                  <div className="applicant-heading">
                    <div>
                      <h3>{app.name}</h3>
                      <p>{app.college}</p>
                    </div>

                    <span className={`status-badge ${(app.status || "Pending").toLowerCase()}`}>
                      {app.status || "Pending"}
                    </span>
                  </div>

                  <div className="application-info">
                    <p>
                      <strong>Email:</strong> {app.email}
                    </p>

                    <p>
                      <strong>College:</strong> {app.college}
                    </p>

                    <p>
                      <strong>Skills:</strong> {app.skills}
                    </p>

                    <p>
                      <strong>Applied Project:</strong> {app.project}
                    </p>
                  </div>

                </div>

                {(!app.status || app.status === "Pending") && (

                  <div className="application-actions">

                    <button
                      className="accept-button"
                      onClick={() => updateStatus(app.id, "Accepted")}
                    >
                      Accept
                    </button>

                    <button
                      className="reject-button"
                      onClick={() => updateStatus(app.id, "Rejected")}
                    >
                      Reject
                    </button>

                  </div>

                )}

              </div>

            ))

          )}

        </section>

      </main>
    </div>
  );
}

export default Applications;
