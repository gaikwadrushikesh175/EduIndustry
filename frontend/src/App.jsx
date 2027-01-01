
import { useState } from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";

import CompanyRegister from "./pages/CompanyRegister";
import Dashboard from "./pages/Dashboard";
import CompanyProfile from "./pages/CompanyProfile";
import PostProject from "./pages/PostProject";
import ManageProjects from "./pages/ManageProjects";
import Applications from "./pages/Applications";
import RecommendedStudents from "./pages/RecommendedStudents";
import RecommendedTeams from "./pages/RecommendedTeams";
import API from "./services/api";

import "./App.css";

function CompanyLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data } = await API.post("/auth/login", {
        email: email.trim(),
        password,
        role: "company",
      });

      localStorage.setItem("token", data.token);
      localStorage.setItem("loggedInUser", JSON.stringify(data.user));

      navigate("/company-dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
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
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="loginPassword">Password</label>
        <input
          id="loginPassword"
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && (
          <p className="login-error" role="alert">{error}</p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <p>
        Don't have an account?{" "}
        <Link to="/company-register">Register here</Link>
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
        <Route path="/recommended-students/:projectId" element={<RecommendedStudents />} />
        <Route path="/recommended-teams/:projectId" element={<RecommendedTeams />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
