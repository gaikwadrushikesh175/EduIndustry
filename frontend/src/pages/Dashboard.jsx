
import { Link } from "react-router-dom";
import { useState } from "react";

function Dashboard() {
  const [projects] = useState(() => {
    return JSON.parse(localStorage.getItem("projects")) || [];
  });

  const totalProjects = projects.length;

  const activeProjects = projects.filter(
    (project) => project.status === "Active"
  ).length;

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>Company Portal</h2>

        <nav>
          <Link to="/company-dashboard" className="active-link">Dashboard</Link>
          <Link to="/company-profile">Company Profile</Link>
          <Link to="/post-project">Post Project</Link>
          <Link to="/manage-projects">My Projects</Link>
          <Link to="/applications">Applications</Link>
        </nav>

        <Link to="/" className="logout">Logout</Link>
      </aside>

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <h1>Company Dashboard</h1>
            <p>Welcome back! Here's your activity overview.</p>
          </div>

          <Link to="/company-profile" className="profile-link">
            Company Account
          </Link>
        </header>

        <section className="stats">
          <div className="stat-card stat-blue">
            <div className="stat-icon">📁</div>
            <h3>Total Projects</h3>
            <h2>{totalProjects}</h2>
          </div>

          <div className="stat-card stat-green">
            <div className="stat-icon">✓</div>
            <h3>Active Projects</h3>
            <h2>{activeProjects}</h2>
          </div>

          <div className="stat-card stat-orange">
            <div className="stat-icon">👥</div>
            <h3>Total Applications</h3>
            <h2>45</h2>
          </div>

          <div className="stat-card stat-purple">
            <div className="stat-icon">🎓</div>
            <h3>Selected Students</h3>
            <h2>10</h2>
          </div>
        </section>

        <section className="dashboard-section" id="projects">
          <div className="section-heading">
            <div>
              <h2>Recent Projects</h2>
              <p>Overview of your posted projects.</p>
            </div>

            <Link to="/post-project" className="profile-link">
              + Post New Project
            </Link>
          </div>

          {projects.length === 0 ? (
            <div className="empty-state">
              <h3>No projects posted yet</h3>
              <p>Start by posting your first industry project.</p>
              <Link to="/post-project" className="primary-button">
                Post Your First Project
              </Link>
            </div>
          ) : (
            projects.map((project) => (
              <div className="dashboard-project-card" key={project.id}>
                <div className="dashboard-project-info">
                  <h3>{project.title}</h3>
                  <p>Skills: {project.skills}</p>
                  <p>Duration: {project.duration}</p>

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

                <span className="project-status">
                  {project.status || "Active"}
                </span>
              </div>
            ))
          )}

          <div className="view-all-link">
            <Link to="/manage-projects">View All Projects →</Link>
          </div>
        </section>

        <section className="dashboard-section" id="applications">
          <div className="section-heading">
            <div>
              <h2>Recent Applications</h2>
              <p>Latest student application activity.</p>
            </div>

            <Link to="/applications" className="view-link">
              View All
            </Link>
          </div>

          <div className="dashboard-application-card">
            <div>
              <h3>Rahul Sharma</h3>
              <p>Applied for Web Development Intern</p>
            </div>
            <span className="application-pending">Pending</span>
          </div>

          <div className="dashboard-application-card">
            <div>
              <h3>Priya Patil</h3>
              <p>Applied for Machine Learning Project</p>
            </div>
            <span className="application-pending">Pending</span>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
