import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

const initialApplications = [
  {
    id: 1,
    name: "Rahul Patil",
    email: "rahul@gmail.com",
    college: "PICT Pune",
    skills: "React, JavaScript, HTML, CSS",
    project: "E-commerce Website",
    status: "Pending",
  },
  {
    id: 2,
    name: "Priya Sharma",
    email: "priya@gmail.com",
    college: "COEP Pune",
    skills: "Python, Machine Learning",
    project: "AI Chatbot",
    status: "Accepted",
  },
  {
    id: 3,
    name: "Amit Deshmukh",
    email: "amit@gmail.com",
    college: "VIT Pune",
    skills: "Node.js, MongoDB, Express",
    project: "Student Portal",
    status: "Pending",
  },
];

function getStoredData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function getProjectTitle(app) {
  if (app?.project && typeof app.project === "object") {
    return app.project.title || "Project";
  }
  return app?.projectTitle || (typeof app?.project === "string" ? app.project : "Project");
}

function Dashboard() {
  const [projects, setProjects] = useState(() => {
    const data = getStoredData("projects", []);
    return Array.isArray(data) ? data : [];
  });

  const [applications, setApplications] = useState(() => {
    const data = getStoredData("applications", initialApplications);
    return Array.isArray(data) ? data : initialApplications;
  });

  const [stats, setStats] = useState({
    total: initialApplications.length,
    Pending: 2,
    Shortlisted: 0,
    Accepted: 1,
    Rejected: 0,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const [projectsRes, appsRes, statsRes] = await Promise.all([
          API.get("/projects/mine"),
          API.get("/applications"),
          API.get("/applications/stats"),
        ]);

        if (cancelled) return;

        const loadedProjects = Array.isArray(projectsRes.data)
          ? projectsRes.data
          : projectsRes.data?.projects || [];

        const loadedApplications = Array.isArray(appsRes.data)
          ? appsRes.data
          : appsRes.data?.applications || [];

        setProjects(loadedProjects);
        setApplications(loadedApplications);
        setStats(statsRes.data || {});

        localStorage.setItem("projects", JSON.stringify(loadedProjects));
        localStorage.setItem("applications", JSON.stringify(loadedApplications));
      } catch (err) {
        if (!cancelled) {
          console.error("Dashboard error:", err);
          setError(err.response?.data?.message || err.message || "Unable to load dashboard data.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeProjects = projects.filter((p) => (p.status || "Active") === "Active").length;
  const totalProjects = projects.length;
  const totalApplications = applications.length;
  const selectedStudents = applications.filter((a) => a.status === "Accepted").length;
  const pendingApplications = applications.filter((a) => !a.status || a.status === "Pending").length;

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        String(p.title || "").toLowerCase().includes(q) ||
        String(p.skills || "").toLowerCase().includes(q) ||
        String(p.projectType || "").toLowerCase().includes(q)
    );
  }, [projects, searchQuery]);

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return applications;
    return applications.filter((a) => {
      const name = a.student?.name || a.name || "";
      const college = a.student?.college || a.college || "";
      const proj = getProjectTitle(a);
      return (
        name.toLowerCase().includes(q) ||
        college.toLowerCase().includes(q) ||
        proj.toLowerCase().includes(q)
      );
    });
  }, [applications, searchQuery]);

  const recentProjects = filteredProjects.slice(0, 3);
  const recentApplications = filteredApplications.slice(0, 3);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("loggedInUser");
  }

  if (loading) {
    return <p style={{ padding: "30px" }}>Loading dashboard...</p>;
  }

  return (
    <div className="dashboard company-dashboard-page">
      <aside className="sidebar">
        <h2>Company Portal</h2>
        <nav>
          <Link to="/company-dashboard" className="active-link">Dashboard</Link>
          <Link to="/company-profile">Company Profile</Link>
          <Link to="/post-project">Post Project</Link>
          <Link to="/manage-projects">My Projects</Link>
          <Link to="/applications">Applications</Link>
        </nav>
        <Link to="/" className="logout" onClick={handleLogout}>Logout</Link>
      </aside>

      <main className="dashboard-content company-dashboard-content">
        <header className="dashboard-header company-welcome-header">
          <div>
            <span className="company-dashboard-eyebrow">COMPANY WORKSPACE</span>
            <h1>Company Dashboard</h1>
            <p>Welcome back! Here&apos;s an overview of your projects and student applications.</p>
          </div>

          <div className="company-dashboard-header-actions">
            <input
              type="search"
              placeholder="Search projects or applicants..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search projects or applicants"
              style={{
                minWidth: 220,
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid var(--border-subtle)",
                background: "var(--bg-surface)",
                fontSize: "13px",
              }}
            />
            <Link to="/applications" className="dashboard-secondary-action">View Applications</Link>
            <Link to="/post-project" className="dashboard-primary-action">+ Post Project</Link>
          </div>
        </header>

        {error && (
          <p className="manage-projects-message error" role="alert">{error}</p>
        )}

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
              <h2>{stats.total ?? totalApplications}</h2>
              <p>{stats.Pending ?? pendingApplications} awaiting review</p>
            </div>
          </div>

          <div className="stat-card stat-purple">
            <div className="stat-icon">🎓</div>
            <div>
              <h3>Selected Students</h3>
              <h2>{stats.Accepted ?? selectedStudents}</h2>
              <p>Accepted applications</p>
            </div>
          </div>
        </section>

        <section className="company-quick-actions">
          <div>
            <span className="company-dashboard-eyebrow">QUICK ACCESS</span>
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

        <section className="dashboard-section company-dashboard-section" id="projects">
          <div className="section-heading">
            <div>
              <span className="company-dashboard-eyebrow">PROJECT OVERVIEW</span>
              <h2>Recent Projects</h2>
              <p>Overview of your posted projects.</p>
            </div>
            <Link to="/post-project" className="dashboard-primary-action">+ Post New Project</Link>
          </div>

          {recentProjects.length === 0 ? (
            <div className="empty-state">
              <h3>{searchQuery ? "No matching projects" : "No projects posted yet"}</h3>
              <p>
                {searchQuery
                  ? "Try clearing your search filter."
                  : "Start by posting your first industry project."}
              </p>
              {!searchQuery && (
                <Link to="/post-project" className="primary-button">Post Your First Project</Link>
              )}
            </div>
          ) : (
            <div className="company-dashboard-project-list">
              {recentProjects.map((project) => {
                const projectId = project._id || project.id;
                return (
                  <div className="dashboard-project-card company-project-card" key={projectId}>
                    <div className="dashboard-project-info">
                      <div className="company-project-heading">
                        <div>
                          <h3>{project.title}</h3>
                          <p className="company-project-type">
                            {project.projectType || "Industry Project"}
                          </p>
                        </div>
                        <span
                          className={`company-project-status ${(project.status || "Active").toLowerCase()}`}
                        >
                          {project.status || "Active"}
                        </span>
                      </div>

                      {project.description && (
                        <p className="company-project-description">{project.description}</p>
                      )}

                      <div className="company-project-meta">
                        <p><strong>Skills:</strong> {project.skills || "Not specified"}</p>
                        <p><strong>Duration:</strong> {project.duration || "Not specified"}</p>
                      </div>

                      <div className="project-recommendation-links">
                        <Link to={`/recommended-students/${projectId}`} className="recommendation-link">
                          Recommended Students
                        </Link>
                        <Link to={`/recommended-teams/${projectId}`} className="team-recommendation-link">
                          Recommended Teams
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {projects.length > 0 && (
            <div className="view-all-link">
              <Link to="/manage-projects">View All Projects →</Link>
            </div>
          )}
        </section>

        <section className="dashboard-section company-dashboard-section" id="applications">
          <div className="section-heading">
            <div>
              <span className="company-dashboard-eyebrow">APPLICATION OVERVIEW</span>
              <h2>Recent Applications</h2>
              <p>Latest available student application records.</p>
            </div>
            <Link to="/applications" className="view-link">View All →</Link>
          </div>

          {recentApplications.length === 0 ? (
            <div className="empty-state">
              <h3>No applications available</h3>
              <p>Student applications will appear here.</p>
            </div>
          ) : (
            <div className="company-dashboard-application-list">
              {recentApplications.map((app) => {
                const studentName = app.student?.name || app.name || "Student";
                const college = app.student?.college || app.college || "College not provided";
                const projectName = getProjectTitle(app);
                const applicationId = app._id || app.id;

                return (
                  <div className="dashboard-application-card company-recent-application" key={applicationId}>
                    <div className="company-recent-applicant">
                      <div className="company-applicant-avatar">
                        {studentName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3>{studentName}</h3>
                        <p>{college}</p>
                        <small>Applied for {projectName}</small>
                      </div>
                    </div>

                    <span className={`application-status ${(app.status || "Pending").toLowerCase()}`}>
                      {app.status || "Pending"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="company-dashboard-bottom-link">
            <Link to="/applications">Manage All Applications →</Link>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;