import { Link, useLocation } from "react-router-dom";

function Sidebar() {
  const { pathname } = useLocation();

  const isActive = (path) => pathname === path;

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("loggedInUser");
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo-icon">E</div>
        <div className="sidebar-brand-text">
          <h2>EduIndustry</h2>
          <span>COMPANY PORTAL</span>
        </div>
      </div>

      <div className="sidebar-section-label">MAIN MENU</div>

      <nav className="sidebar-nav">
        <Link
          to="/company-dashboard"
          className={isActive("/company-dashboard") ? "active-link" : ""}
        >
          Dashboard
        </Link>

        <Link
          to="/company-profile"
          className={isActive("/company-profile") ? "active-link" : ""}
        >
          Company Profile
        </Link>

        <Link
          to="/post-project"
          className={isActive("/post-project") ? "active-link" : ""}
        >
          Post Project
        </Link>

        <Link
          to="/manage-projects"
          className={isActive("/manage-projects") ? "active-link" : ""}
        >
          My Projects
        </Link>

        <Link
          to="/applications"
          className={isActive("/applications") ? "active-link" : ""}
        >
          Applications
        </Link>
      </nav>

      <Link to="/" className="logout" onClick={handleLogout}>
        Logout
      </Link>
    </aside>
  );
}

export default Sidebar;