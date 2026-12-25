
import "./App.css";
import { useState, useEffect } from "react";

import {
  apiFetch,
  getToken,
  getRole,
  loginAdmin,
  clearToken
} from "./api";

import Students from "./pages/Students";
import Companies from "./pages/Companies";
import Projects from "./pages/Projects";
import Faculty from "./pages/Faculty";
import Teams from "./pages/Teams";
import Analytics from "./pages/Analytics";
import Progress from "./pages/Progress";
import Recommendations from "./pages/Recommendations";

function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      await loginAdmin(email, password);
      onLogin();
    } catch (err) {
      setError(err.message || "Unable to login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.loginPage}>
      <form onSubmit={handleSubmit} style={styles.loginCard}>
        <h1 style={styles.loginTitle}>EI Admin Portal</h1>

        <p style={styles.loginSubtitle}>
          Sign in to manage the EduIndustry platform.
        </p>

        <label style={styles.label}>Email Address</label>

        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter admin email"
          required
          style={styles.input}
        />

        <label style={styles.label}>Password</label>

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password"
          required
          style={styles.input}
        />

        {error && <p style={styles.error}>{error}</p>}

        <button
          type="submit"
          disabled={loading}
          style={styles.loginButton}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <p style={styles.loginFooter}>
          Authorized administrators only
        </p>
      </form>
    </div>
  );
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(getToken() && getRole() === "admin")
  );

  const [activePage, setActivePage] = useState("Dashboard");
  const [dashboardData, setDashboardData] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Handle expired login sessions
  useEffect(() => {
    const handleAuthExpired = () => {
      setIsAuthenticated(false);
      setApiError("Your session has expired. Please log in again.");
    };

    window.addEventListener("admin-auth-expired", handleAuthExpired);

    return () => {
      window.removeEventListener(
        "admin-auth-expired",
        handleAuthExpired
      );
    };
  }, []);

  // Refresh dashboard when student data changes
  useEffect(() => {
    const handleStudentsUpdated = () => {
      setRetryCount((count) => count + 1);
    };

    window.addEventListener("students-updated", handleStudentsUpdated);

    return () => {
      window.removeEventListener(
        "students-updated",
        handleStudentsUpdated
      );
    };
  }, []);

  // Fetch dashboard data after admin login or when refreshed
  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setApiError("");

        const [dashboardResponse, companiesResponse] = await Promise.all([
          apiFetch("/api/dashboard"),
          apiFetch("/api/companies")
        ]);

        if (!dashboardResponse.ok || !companiesResponse.ok) {
          if (
            dashboardResponse.status === 401 ||
            companiesResponse.status === 401
          ) {
            throw new Error("Session expired. Please log in again.");
          }

          if (
            dashboardResponse.status === 403 ||
            companiesResponse.status === 403
          ) {
            throw new Error("Access denied. Admin account required.");
          }

          throw new Error(
            `Unable to fetch dashboard data. Dashboard: ${dashboardResponse.status}, Companies: ${companiesResponse.status}`
          );
        }

        const dashboard = await dashboardResponse.json();
        const companyData = await companiesResponse.json();

        setDashboardData(dashboard);
        setCompanies(
          Array.isArray(companyData) ? companyData : []
        );
      } catch (error) {
        console.error("Dashboard API Error:", error);
        setApiError(error.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [retryCount, isAuthenticated]);

  const handleLogout = () => {
    clearToken();
    setIsAuthenticated(false);
    setDashboardData(null);
    setCompanies([]);
    setActivePage("Dashboard");
    setApiError("");
  };

  if (!isAuthenticated) {
    return (
      <AdminLogin
        onLogin={() => {
          setIsAuthenticated(true);
          setRetryCount((count) => count + 1);
        }}
      />
    );
  }

  const stats = [
    {
      title: "Total Students",
      value: dashboardData?.totalStudents ?? "--",
      note: "From database",
      icon: "👨‍🎓"
    },
    {
      title: "Total Companies",
      value: companies.length,
      note: "From database",
      icon: "🏢"
    },
    {
      title: "Total Projects",
      value: dashboardData?.totalProjects ?? "--",
      note: "From database",
      icon: "📁"
    },
    {
      title: "Total Faculty",
      value: dashboardData?.totalFaculty ?? "--",
      note: "From backend",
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

          <button className="account-btn" onClick={handleLogout}>
            Logout
          </button>
        </header>

        {/* Dashboard */}
        {activePage === "Dashboard" && (
          <>
            {/* API Status */}
            <section className="content-card api-status-card">
              <div className="section-header">
                <div>
                  <h2>Backend Connection</h2>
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

const styles = {
  loginPage: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f3f6fc",
    padding: "20px",
    boxSizing: "border-box"
  },

  loginCard: {
    width: "100%",
    maxWidth: "420px",
    background: "#ffffff",
    padding: "40px",
    borderRadius: "12px",
    boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
    boxSizing: "border-box"
  },

  loginTitle: {
    color: "#1c2b59",
    textAlign: "center",
    marginBottom: "10px"
  },

  loginSubtitle: {
    color: "#687386",
    textAlign: "center",
    marginBottom: "30px"
  },

  label: {
    display: "block",
    marginBottom: "8px",
    fontWeight: "600",
    color: "#26334d"
  },

  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "20px",
    border: "1px solid #d5dbea",
    borderRadius: "6px",
    fontSize: "15px",
    boxSizing: "border-box"
  },

  loginButton: {
    width: "100%",
    padding: "13px",
    background: "#2864e8",
    color: "#ffffff",
    border: "none",
    borderRadius: "6px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer"
  },

  error: {
    color: "#d93025",
    fontSize: "14px",
    marginBottom: "15px"
  },

  loginFooter: {
    textAlign: "center",
    color: "#7b8495",
    fontSize: "13px",
    marginTop: "22px"
  }
};

export default App;
