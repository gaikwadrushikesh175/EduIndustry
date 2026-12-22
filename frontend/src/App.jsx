
import { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link
} from "react-router-dom";

import CompanyRegister from "./pages/CompanyRegister";
import Dashboard from "./pages/Dashboard";
import CompanyProfile from "./pages/CompanyProfile";
import PostProject from "./pages/PostProject";
import ManageProjects from "./pages/ManageProjects";
import Applications from "./pages/Applications";
import RecommendedStudents from "./pages/RecommendedStudents";
import RecommendedTeams from "./pages/RecommendedTeams";

import "./App.css";

// Protect company pages
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("loggedInUser") || "null");

  if (!token || user?.role !== "company") {
    return <Navigate to="/" replace />;
  }

  return children;
}

// Logout handler
function Logout() {
  useEffect(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("loggedInUser");
    window.location.replace("/");
  }, []);

  return <p>Logging out...</p>;
}

function CompanyLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email,
            password,
            role: "company"
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("loggedInUser", JSON.stringify(data.user));

      window.location.href = "/company-dashboard";

    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-container">
      <h1>Industry–Student Project Platform</h1>
      <h2>Company Login</h2>

      <form onSubmit={handleSubmit}>
        <label>Company Email</label>
        <input
          type="email"
          placeholder="Enter company email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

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
        <Route path="/logout" element={<Logout />} />

        <Route
          path="/company-dashboard"
          element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
        />

        <Route
          path="/company-profile"
          element={<ProtectedRoute><CompanyProfile /></ProtectedRoute>}
        />

        <Route
          path="/post-project"
          element={<ProtectedRoute><PostProject /></ProtectedRoute>}
        />

        <Route
          path="/manage-projects"
          element={<ProtectedRoute><ManageProjects /></ProtectedRoute>}
        />

        <Route
          path="/applications"
          element={<ProtectedRoute><Applications /></ProtectedRoute>}
        />

        <Route
          path="/recommended-students/:projectId"
          element={<ProtectedRoute><RecommendedStudents /></ProtectedRoute>}
        />

        <Route
          path="/recommended-teams/:projectId"
          element={<ProtectedRoute><RecommendedTeams /></ProtectedRoute>}
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
