
import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";

import CompanyRegister from "./pages/CompanyRegister";
import Dashboard from "./pages/Dashboard";
import CompanyProfile from "./pages/CompanyProfile";
import PostProject from "./pages/PostProject";
import ManageProjects from "./pages/ManageProjects";
import Applications from "./pages/Applications";
import RecommendedStudents from "./pages/RecommendedStudents";
import RecommendedTeams from "./pages/RecommendedTeams";

import "./App.css";

function CompanyLogin() {
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();

    // Preview navigation only.
    // Real authentication will be connected through the backend later.
    navigate("/company-dashboard");
  }

  return (
    <div className="login-container">
      <h1>EduIndustry</h1>
      <h2>Company Login</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="loginEmail">Company Email</label>
        <input
          id="loginEmail"
          type="email"
          placeholder="Enter company email"
          required
        />

        <label htmlFor="loginPassword">Password</label>
        <input
          id="loginPassword"
          type="password"
          placeholder="Enter password"
          required
        />

        <button type="submit">Preview Dashboard</button>
      </form>

      <p>
        Don't have an account?{" "}
        <Link to="/company-register">Register here</Link>
      </p>

      <p className="login-preview-note">
        Prototype mode: credentials are not verified yet.
      </p>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CompanyLogin />} />

        <Route
          path="/company-register"
          element={<CompanyRegister />}
        />

        <Route
          path="/company-dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/company-profile"
          element={<CompanyProfile />}
        />

        <Route
          path="/post-project"
          element={<PostProject />}
        />

        <Route
          path="/manage-projects"
          element={<ManageProjects />}
        />

        <Route
          path="/applications"
          element={<Applications />}
        />

        <Route
          path="/recommended-students/:projectId"
          element={<RecommendedStudents />}
        />

        <Route
          path="/recommended-teams/:projectId"
          element={<RecommendedTeams />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
