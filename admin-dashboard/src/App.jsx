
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
      <div style={styles.loginDecoration}>
        <div style={styles.loginGlow}></div>
        <div style={styles.loginGlowTwo}></div>
      </div>

      <form onSubmit={handleSubmit} style={styles.loginCard}>
        <div style={styles.brandIcon}>
          EI
        </div>

        <p style={styles.loginEyebrow}>
          EDUINDUSTRY ADMINISTRATION
        </p>

        <h1 style={styles.loginTitle}>
          Welcome back
        </h1>

        <p style={styles.loginSubtitle}>
          Sign in to manage and monitor your EduIndustry platform.
        </p>

        <div style={styles.loginDivider}></div>

        <label style={styles.label} htmlFor="admin-email">
          Email Address
        </label>

        <input
          id="admin-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter admin email"
          required
          autoComplete="username"
          style={styles.input}
        />

        <label style={styles.label} htmlFor="admin-password">
          Password
        </label>

        <input
          id="admin-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
          autoComplete="current-password"
          style={styles.input}
        />

        {error && (
          <p style={styles.error} role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            ...styles.loginButton,
            ...(loading ? styles.loginButtonDisabled : {})
          }}
        >
          {loading ? "Signing in..." : "Sign In to Dashboard"}
          {!loading && <span style={styles.loginArrow}>→</span>}
        </button>

        <div style={styles.loginFooter}>
          <span style={styles.securityDot}></span>
          Authorized administrators only
        </div>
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
    width: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    overflow: "hidden",
    padding: "24px",
    boxSizing: "border-box",
    background: "linear-gradient(135deg, #09142f 0%, #142b59 55%, #1e4b91 100%)",
    fontFamily: '"Inter", "Segoe UI", Arial, sans-serif'
  },

  loginDecoration: {
    position: "absolute",
    inset: 0,
    overflow: "hidden",
    pointerEvents: "none"
  },

  loginGlow: {
    position: "absolute",
    width: "420px",
    height: "420px",
    borderRadius: "50%",
    background: "rgba(59, 130, 246, 0.18)",
    filter: "blur(90px)",
    top: "-150px",
    right: "-100px"
  },

  loginGlowTwo: {
    position: "absolute",
    width: "350px",
    height: "350px",
    borderRadius: "50%",
    background: "rgba(96, 165, 250, 0.12)",
    filter: "blur(90px)",
    bottom: "-150px",
    left: "-100px"
  },

  loginCard: {
    position: "relative",
    zIndex: 1,
    width: "100%",
    maxWidth: "440px",
    background: "#ffffff",
    padding: "42px 40px 32px",
    borderRadius: "20px",
    boxShadow: "0 30px 90px rgba(0, 0, 0, 0.30)",
    border: "1px solid rgba(255,255,255,0.6)",
    boxSizing: "border-box"
  },

  brandIcon: {
    width: "58px",
    height: "58px",
    margin: "0 auto 18px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "17px",
    background: "linear-gradient(135deg, #2563eb, #1e40af)",
    color: "#ffffff",
    fontSize: "23px",
    fontWeight: "800",
    letterSpacing: "-1px",
    boxShadow: "0 9px 22px rgba(37, 99, 235, 0.28)"
  },

  loginEyebrow: {
    textAlign: "center",
    color: "#2563eb",
    fontSize: "10px",
    fontWeight: "800",
    letterSpacing: "2px",
    marginBottom: "12px"
  },

  loginTitle: {
    color: "#14264b",
    textAlign: "center",
    fontSize: "29px",
    fontWeight: "800",
    letterSpacing: "-1px",
    marginBottom: "9px"
  },

  loginSubtitle: {
    color: "#718096",
    textAlign: "center",
    fontSize: "13px",
    lineHeight: "1.7",
    marginBottom: "25px"
  },

  loginDivider: {
    height: "1px",
    background: "#edf1f7",
    marginBottom: "24px"
  },

  label: {
    display: "block",
    marginBottom: "8px",
    marginTop: "17px",
    fontSize: "13px",
    fontWeight: "700",
    color: "#263653"
  },

  input: {
    width: "100%",
    padding: "13px 14px",
    border: "1px solid #dce4f0",
    borderRadius: "10px",
    fontSize: "14px",
    color: "#1e293b",
    background: "#f8faff",
    outline: "none",
    boxSizing: "border-box",
    transition: "border-color 0.2s ease, box-shadow 0.2s ease"
  },

  loginButton: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    padding: "14px",
    marginTop: "25px",
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: "750",
    cursor: "pointer",
    boxShadow: "0 8px 20px rgba(37, 99, 235, 0.24)",
    transition: "all 0.2s ease"
  },

  loginButtonDisabled: {
    opacity: 0.7,
    cursor: "not-allowed"
  },

  loginArrow: {
    fontSize: "19px",
    lineHeight: 1
  },

  error: {
    color: "#b91c1c",
    background: "#fef2f2",
    border: "1px solid #fecaca",
    borderRadius: "8px",
    padding: "10px 12px",
    fontSize: "13px",
    marginTop: "15px",
    marginBottom: "0"
  },

  loginFooter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    color: "#8490a4",
    fontSize: "11px",
    marginTop: "25px"
  },

  securityDot: {
    width: "7px",
    height: "7px",
    display: "inline-block",
    borderRadius: "50%",
    background: "#16a34a"
  }
};

export default App;
