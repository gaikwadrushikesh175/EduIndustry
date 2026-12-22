
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    Pending: 0,
    Shortlisted: 0,
    Accepted: 0,
    Rejected: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Please log in again.");
        window.location.href = "/";
        return;
      }

      try {
        const headers = {
          Authorization: `Bearer ${token}`
        };

        const [projectsResponse, applicationsResponse, statsResponse] =
          await Promise.all([
            fetch("http://localhost:5000/api/projects/mine", { headers }),
            fetch("http://localhost:5000/api/applications", { headers }),
            fetch("http://localhost:5000/api/applications/stats", { headers })
          ]);

        const projectsData = await projectsResponse.json();
        const applicationsData = await applicationsResponse.json();
        const statsData = await statsResponse.json();

        if (
          !projectsResponse.ok ||
          !applicationsResponse.ok ||
          !statsResponse.ok
        ) {
          throw new Error(
            projectsData.message ||
            applicationsData.message ||
            statsData.message ||
            "Failed to load dashboard"
          );
        }

        setProjects(projectsData);
        setApplications(applicationsData);
        setStats(statsData);
      } catch (error) {
        console.error("Dashboard error:", error);
        alert(error.message);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const activeProjects = projects.filter(
    (project) => project.status === "Active"
  ).length;

  const recentProjects = projects.slice(0, 3);
  const recentApplications = applications.slice(0, 2);

  if (loading) {
    return <p style={{ padding: "30px" }}>Loading dashboard...</p>;
  }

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

        <Link to="/logout" className="logout">Logout</Link>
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
            <h2>{projects.length}</h2>
          </div>

          <div className="stat-card stat-green">
            <div className="stat-icon">✓</div>
            <h3>Active Projects</h3>
            <h2>{activeProjects}</h2>
          </div>

          <div className="stat-card stat-orange">
            <div className="stat-icon">👥</div>
            <h3>Total Applications</h3>
            <h2>{stats.total}</h2>
          </div>

          <div className="stat-card stat-purple">
            <div className="stat-icon">🎓</div>
            <h3>Selected Students</h3>
            <h2>{stats.Accepted}</h2>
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

          {recentProjects.length === 0 ? (
            <div className="empty-state">
              <h3>No projects posted yet</h3>
              <p>Start by posting your first industry project.</p>
              <Link to="/post-project" className="primary-button">
                Post Your First Project
              </Link>
            </div>
          ) : (
            recentProjects.map((project) => (
              <div className="dashboard-project-card" key={project._id}>
                <div className="dashboard-project-info">
                  <h3>{project.title}</h3>
                  <p>Skills: {project.skills}</p>
                  <p>Duration: {project.duration}</p>

                  <div className="project-recommendation-links">
                    <Link
                      to={`/recommended-students/${project._id}`}
                      className="recommendation-link"
                    >
                      Recommended Students
                    </Link>

                    <Link
                      to={`/recommended-teams/${project._id}`}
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

          {recentApplications.length === 0 ? (
            <div className="empty-state">
              <h3>No applications received yet</h3>
              <p>Student applications will appear here.</p>
            </div>
          ) : (
            recentApplications.map((app) => (
              <div className="dashboard-application-card" key={app._id}>
                <div>
                  <h3>{app.student?.name || app.name || "Student"}</h3>
                  <p>
                    Applied for {app.project?.title || "Project"}
                  </p>
                </div>

                <span className="application-pending">
                  {app.status}
                </span>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
