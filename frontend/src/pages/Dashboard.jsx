
import { Link } from "react-router-dom";
import { useState } from "react";

// Default sample applications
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

// Safely read data from localStorage
function getStoredData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function Dashboard() {
  const [projects] = useState(() => {
    const data = getStoredData("projects", []);
    return Array.isArray(data) ? data : [];
  });

  const [applications] = useState(() => {
    const data = getStoredData("applications", initialApplications);
    return Array.isArray(data) ? data : initialApplications;
  });

  // Dashboard statistics
  const totalProjects = projects.length;

  const activeProjects = projects.filter(
    (project) => project.status === "Active"
  ).length;

  const totalApplications = applications.length;

  const selectedStudents = applications.filter(
    (app) => app.status === "Accepted"
  ).length;

  const pendingApplications = applications.filter(
    (app) => !app.status || app.status === "Pending"
  ).length;

  const recentProjects = projects.slice(0, 3);
  const recentApplications = applications.slice(0, 3);

  return (
    <div className="dashboard company-dashboard-page">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>Company Portal</h2>

        <nav>
          <Link to="/company-dashboard" className="active-link">
            Dashboard
          </Link>

          <Link to="/company-profile">Company Profile</Link>
          <Link to="/post-project">Post Project</Link>
          <Link to="/manage-projects">My Projects</Link>
          <Link to="/applications">Applications</Link>
        </nav>

        <Link to="/" className="logout">
          Logout
        </Link>
      </aside>

      {/* Main Dashboard */}
      <main className="dashboard-content company-dashboard-content">

        {/* Welcome Header */}
        <header className="dashboard-header company-welcome-header">
          <div>
            <span className="company-dashboard-eyebrow">
              COMPANY WORKSPACE
            </span>

            <h1>Company Dashboard</h1>

            <p>
              Welcome back! Here's an overview of your projects
              and student applications.
            </p>
          </div>

          <div className="company-dashboard-header-actions">
            <Link to="/applications" className="dashboard-secondary-action">
              View Applications
            </Link>

            <Link to="/post-project" className="dashboard-primary-action">
              + Post Project
            </Link>
          </div>
        </header>

        {/* Statistics */}
        <section className="stats company-dashboard-stats">

          <div className="stat-card stat-blue">
            <div className="stat-icon">📁</div>
            <div>
              <h3>Total Projects</h3>
              <h2>{totalProjects}</h2>
              <p>Projects posted by your company</p>
            </div>
          </div>

          <div className="stat-card stat-green">
            <div className="stat-icon">✓</div>
            <div>
              <h3>Active Projects</h3>
              <h2>{activeProjects}</h2>
              <p>Currently active projects</p>
            </div>
          </div>

          <div className="stat-card stat-orange">
            <div className="stat-icon">👥</div>
            <div>
              <h3>Total Applications</h3>
              <h2>{totalApplications}</h2>
              <p>
                {pendingApplications} awaiting review
              </p>
            </div>
          </div>

          <div className="stat-card stat-purple">
            <div className="stat-icon">🎓</div>
            <div>
              <h3>Selected Students</h3>
              <h2>{selectedStudents}</h2>
              <p>Accepted applications</p>
            </div>
          </div>

        </section>

        {/* Quick Actions */}
        <section className="company-quick-actions">

          <div>
            <span className="company-dashboard-eyebrow">
              QUICK ACCESS
            </span>
            <h2>Manage Your Workspace</h2>
            <p>Quickly access the tools you use most.</p>
          </div>

          <div className="company-quick-action-grid">

            <Link to="/post-project" className="company-quick-action">
              <span className="quick-action-icon">＋</span>
              <span>
                <strong>Post a Project</strong>
                <small>Create a new project opportunity</small>
              </span>
            </Link>

            <Link to="/manage-projects" className="company-quick-action">
              <span className="quick-action-icon">▤</span>
              <span>
                <strong>Manage Projects</strong>
                <small>View and update your projects</small>
              </span>
            </Link>

            <Link to="/applications" className="company-quick-action">
              <span className="quick-action-icon">♙</span>
              <span>
                <strong>Review Applications</strong>
                <small>Check student applications and shortlists</small>
              </span>
            </Link>

            <Link to="/company-profile" className="company-quick-action">
              <span className="quick-action-icon">⚙</span>
              <span>
                <strong>Company Profile</strong>
                <small>Update your company information</small>
              </span>
            </Link>

          </div>
        </section>

        {/* Recent Projects */}
        <section className="dashboard-section company-dashboard-section" id="projects">

          <div className="section-heading">
            <div>
              <span className="company-dashboard-eyebrow">
                PROJECT OVERVIEW
              </span>
              <h2>Recent Projects</h2>
              <p>Overview of your posted projects.</p>
            </div>

            <Link to="/post-project" className="dashboard-primary-action">
              + Post New Project
            </Link>
          </div>

          {recentProjects.length === 0 ? (
            <div className="empty-state">
              <h3>No projects posted yet</h3>
              <p>
                Start by posting your first industry project.
              </p>

              <Link to="/post-project" className="primary-button">
                Post Your First Project
              </Link>
            </div>
          ) : (
            <div className="company-dashboard-project-list">
              {recentProjects.map((project) => (
                <div
                  className="dashboard-project-card company-project-card"
                  key={project.id}
                >

                  <div className="dashboard-project-info">

                    <div className="company-project-heading">
                      <div>
                        <h3>{project.title}</h3>
                        <p className="company-project-type">
                          {project.projectType || "Industry Project"}
                        </p>
                      </div>

                      <span
                        className={`company-project-status ${
                          (project.status || "Active").toLowerCase()
                        }`}
                      >
                        {project.status || "Active"}
                      </span>
                    </div>

                    {project.description && (
                      <p className="company-project-description">
                        {project.description}
                      </p>
                    )}

                    <div className="company-project-meta">
                      <p>
                        <strong>Skills:</strong>{" "}
                        {project.skills || "Not specified"}
                      </p>

                      <p>
                        <strong>Duration:</strong>{" "}
                        {project.duration || "Not specified"}
                      </p>
                    </div>

                    <div className="project-recommendation-links">
                      <Link
                        to={`/recommended-students/${project.id}`}
                        className="recommendation-link"
                      >
                        Recommended Students
                      </Link>

                      <Link
                        to={`/recommended-teams/${project.id}`}
                        className="team-recommendation-link"
                      >
                        Recommended Teams
                      </Link>
                    </div>

                  </div>

                </div>
              ))}
            </div>
          )}

          {projects.length > 0 && (
            <div className="view-all-link">
              <Link to="/manage-projects">
                View All Projects →
              </Link>
            </div>
          )}

        </section>

        {/* Recent Applications */}
        <section
          className="dashboard-section company-dashboard-section"
          id="applications"
        >

          <div className="section-heading">
            <div>
              <span className="company-dashboard-eyebrow">
                APPLICATION OVERVIEW
              </span>
              <h2>Recent Applications</h2>
              <p>
                Latest available student application records.
              </p>
            </div>

            <Link to="/applications" className="view-link">
              View All →
            </Link>
          </div>

          {recentApplications.length === 0 ? (
            <div className="empty-state">
              <h3>No applications available</h3>
              <p>
                Student applications will appear here.
              </p>
            </div>
          ) : (
            <div className="company-dashboard-application-list">
              {recentApplications.map((app) => (
                <div
                  className="dashboard-application-card company-recent-application"
                  key={app.id}
                >

                  <div className="company-recent-applicant">
                    <div className="company-applicant-avatar">
                      {app.name?.charAt(0)?.toUpperCase() || "S"}
                    </div>

                    <div>
                      <h3>{app.name}</h3>
                      <p>{app.college || "College not provided"}</p>
                      <small>Applied for {app.project}</small>
                    </div>
                  </div>

                  <span
                    className={`application-status ${
                      (app.status || "Pending").toLowerCase()
                    }`}
                  >
                    {app.status || "Pending"}
                  </span>

                </div>
              ))}
            </div>
          )}

          <div className="company-dashboard-bottom-link">
            <Link to="/applications">
              Manage All Applications →
            </Link>
          </div>

        </section>

      </main>
    </div>
  );
}

export default Dashboard;
