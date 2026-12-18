
import { BrowserRouter, Routes, Route } from "react-router-dom";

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
  return (
    <div className="login-container">
      <h1>Industry–Student Project Platform</h1>
      <h2>Company Login</h2>

      <form>
        <label>Company Email</label>
        <input
          type="email"
          placeholder="Enter company email"
          required
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Enter password"
          required
        />

        <button type="submit">Login</button>
      </form>

      <p>
        Don't have an account?{" "}
        <a href="/company-register">Register here</a>
      </p>

      <p>
        <a href="/company-dashboard">
          Preview Company Dashboard
        </a>
      </p>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CompanyLogin />} />
        <Route path="/company-register" element={<CompanyRegister />} />
        <Route path="/company-dashboard" element={<Dashboard />} />
        <Route path="/company-profile" element={<CompanyProfile />} />
        <Route path="/post-project" element={<PostProject />} />
        <Route path="/manage-projects" element={<ManageProjects />} />
        <Route path="/applications" element={<Applications />} />

        {/* Recommendation Pages */}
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
