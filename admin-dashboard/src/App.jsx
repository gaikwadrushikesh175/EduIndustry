
import "./App.css";
import { useState, useEffect } from "react";

import Students from "./pages/Students";
import Companies from "./pages/Companies";
import Projects from "./pages/Projects";
import Faculty from "./pages/Faculty";
import Teams from "./pages/Teams";
import Analytics from "./pages/Analytics";
import Progress from "./pages/Progress";
import Recommendations from "./pages/Recommendations";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const [dashboardData, setDashboardData] = useState(null);
  const [companies, setCompanies] = useState([]);

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Fetch dashboard and company data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setApiError("");

        const [dashboardResponse, companiesResponse] = await Promise.all([
          fetch("http://localhost:5000/api/dashboard"),
          fetch("http://localhost:5000/api/companies")
        ]);

        if (!dashboardResponse.ok || !companiesResponse.ok) {
          throw new Error("Unable to fetch dashboard data.");
        }

        const dashboard = await dashboardResponse.json();
        const companyData = await companiesResponse.json();

        setDashboardData(dashboard);
        setCompanies(companyData);
      } catch (error) {
        console.error("Dashboard API Error:", error);
        setApiError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [retryCount]);

  const stats = [
    {
      title: "Total Students",
      value: dashboardData?.totalStudents ?? "--",
      note: "From AI engine",
      icon: "👨‍🎓"
    },
    {
      title: "Total Companies",
      value: companies.length,
      note: "From backend",
      icon: "🏢"
    },
    {
      title: "Total Projects",
      value: dashboardData?.totalProjects ?? "--",
      note: "From AI engine",
      icon: "📁"
    },
    {
      title: "Total Faculty",
      value: dashboardData?.totalFaculty ?? "--",
      note: "From AI engine",
      icon: "👨‍🏫"
    }
  ];

  const quickActions = [
    { title: "Manage Students", page: "Students", icon: "👨‍🎓" },
    { title: "Manage Projects", page: "Projects", icon: "📁" },
    { title: "Manage Teams", page: "Teams", icon: "👥" },
    { title: "View Analytics", page: "Analytics", icon: "📊" },
    { title: "AI Recommendations", page: "Recommendations", icon: "🤖" }
  ];

  return (
    <div className="dashboard">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>Admin Portal</h2>

        <nav>
          {[
            "Dashboard",
            "Students",
            "Companies",
            "Projects",
            "Recommendations",
            "Faculty",
            "Teams",
            "Analytics",
            "Progress Tracking"
          ].map((page) => (
            <button
              key={page}
              className={activePage === page ? "active" : ""}
              onClick={() => setActivePage(page)}
            >
              {page}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Header */}
        <header className="header">
          <div>
            <h1>
              {activePage === "Dashboard"
                ? "Admin Dashboard"
                : activePage}
            </h1>

            <p>
              {activePage === "Dashboard"
                ? "Welcome back! Here's your platform overview."
                : `Manage and monitor ${activePage.toLowerCase()}.`}
            </p>
          </div>

          <button className="account-btn">
            Admin Account
          </button>
        </header>

        {/* Dashboard */}
        {activePage === "Dashboard" && (
          <>

            {/* API Status */}
            <section className="content-card api-status-card">
              <div className="section-header">
                <div>
                  <h2>AI Engine Connection</h2>
                  <p>Data source: localhost:5000</p>
                </div>

                <span
                  className={`status ${
                    loading || apiError
                      ? "pending-status"
                      : "active-status"
                  }`}
                >
                  {loading
                    ? "Connecting..."
                    : apiError
                    ? "Connection Failed"
                    : "Connected"}
                </span>
              </div>

              {apiError && (
                <div className="api-error">
                  <p>{apiError}</p>

                  <button
                    onClick={() => setRetryCount((count) => count + 1)}
                  >
                    Retry Connection
                  </button>
                </div>
              )}
            </section>

            {/* Platform Statistics */}
            <section className="stats-grid">
              {stats.map((stat) => (
                <div className="stat-card" key={stat.title}>
                  <div className="stat-top">
                    <h3>{stat.title}</h3>
                    <span className="stat-icon">{stat.icon}</span>
                  </div>

                  <h2>{loading ? "..." : stat.value}</h2>

                  <p className="stat-note">{stat.note}</p>
                </div>
              ))}
            </section>

            {/* AI Matching Overview */}
            <section className="content-card">
              <div className="section-header">
                <h2>AI Matching Overview</h2>

                <span className="status active-status">
                  AI Engine
                </span>
              </div>

              <div className="ai-overview-grid">
                <div className="ai-overview-item">
                  <h3>
                    {loading
                      ? "..."
                      : dashboardData?.totalRecommendations ?? "--"}
                  </h3>
                  <p>Recommendations Generated</p>
                </div>

                <div className="ai-overview-item">
                  <h3>
                    {loading
                      ? "..."
                      : `${dashboardData?.averageMatchScore ?? "--"}%`}
                  </h3>
                  <p>Average Match Score</p>
                </div>

                <div className="ai-overview-item">
                  <h3>--</h3>
                  <p>Successful Matches (Not Tracked)</p>
                </div>
              </div>
            </section>

            {/* Project Progress Overview */}
            <section className="content-card">
              <div className="section-header">
                <h2>Project Progress Overview</h2>

                <button
                  onClick={() => setActivePage("Progress Tracking")}
                >
                  View Details
                </button>
              </div>

              <div className="ai-overview-grid">
                <div className="ai-overview-item">
                  <h3>
                    {loading
                      ? "..."
                      : dashboardData?.progress?.completedProjects ?? "--"}
                  </h3>
                  <p>Completed Projects</p>
                </div>

                <div className="ai-overview-item">
                  <h3>
                    {loading
                      ? "..."
                      : dashboardData?.progress?.ongoingProjects ?? "--"}
                  </h3>
                  <p>Ongoing Projects</p>
                </div>

                <div className="ai-overview-item">
                  <h3>
                    {loading
                      ? "..."
                      : `${dashboardData?.progress?.averageProgress ?? "--"}%`}
                  </h3>
                  <p>Average Project Progress</p>
                </div>
              </div>
            </section>

            {/* Quick Actions */}
            <section className="content-card">
              <h2>Quick Actions</h2>

              <div className="quick-actions-grid">
                {quickActions.map((action) => (
                  <button
                    className="quick-action-btn"
                    key={action.page}
                    onClick={() => setActivePage(action.page)}
                  >
                    <span>{action.icon}</span>
                    <strong>{action.title}</strong>
                    <small>Open section →</small>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}

        {/* Other Pages */}
        {activePage === "Students" && <Students />}
        {activePage === "Companies" && <Companies />}
        {activePage === "Projects" && <Projects />}
        {activePage === "Recommendations" && <Recommendations />}
        {activePage === "Faculty" && <Faculty />}
        {activePage === "Teams" && <Teams />}
        {activePage === "Analytics" && <Analytics />}
        {activePage === "Progress Tracking" && <Progress />}

      </main>
    </div>
  );
}

export default App;
