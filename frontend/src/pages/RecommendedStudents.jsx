
import { Link, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import API from "../services/api";

function RecommendedStudents() {
  const { projectId } = useParams();

  const [shortlistedStudents, setShortlistedStudents] = useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem(`shortlisted-${projectId}`)
    ) || [];
  } catch {
    return [];
  }
});
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load the company's posted projects
  function getProjects() {
    try {
      return JSON.parse(localStorage.getItem("projects")) || [];
    } catch {
      return [];
    }
  }

  const projects = getProjects();

  const project = projects.find(
    (item) => String(item.id) === String(projectId)
  );

  // Fetch AI recommendations for the selected project
  useEffect(() => {
    async function fetchRecommendations() {
      if (!project) {
        setError("Project not found. Please check your posted projects.");
        setLoading(false);
        return;
      }

      if (!project.skills || !project.skills.trim()) {
        setError("This project does not have any required skills.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await API.post("/company-recommendations", {
          id: project.id,
          title: project.title,
          description: project.description,
          skills: project.skills,
          duration: project.duration,
          projectType: project.projectType
        });

        setStudents(response.data.recommendations || []);
      } catch (err) {
        console.error("Recommendation error:", err);
        setError(
          err.response?.data?.message ||
          "Unable to load AI recommendations. Please try again."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchRecommendations();
  }, [projectId]);

  // Save shortlisted students for this project
useEffect(() => {
  localStorage.setItem(
    `shortlisted-${projectId}`,
    JSON.stringify(shortlistedStudents)
  );
}, [shortlistedStudents, projectId]);

  // Shortlist or remove a student
  function handleShortlist(studentId) {
    setShortlistedStudents((previous) =>
      previous.includes(studentId)
        ? previous.filter((id) => id !== studentId)
        : [...previous, studentId]
    );
  }

  // Convert student skill objects into readable names
  function getStudentSkills(skills) {
    if (!Array.isArray(skills)) {
      return String(skills || "")
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);
    }

    return skills.map((skill) =>
      typeof skill === "string" ? skill : skill.name
    ).filter(Boolean);
  }

  return (
    <div className="dashboard">

      <aside className="sidebar">
        <h2>Company Portal</h2>

        <nav>
          <Link to="/company-dashboard">Dashboard</Link>
          <Link to="/company-profile">Company Profile</Link>
          <Link to="/post-project">Post Project</Link>
          <Link to="/manage-projects">My Projects</Link>
          <Link to="/applications">Applications</Link>
        </nav>

        <Link to="/" className="logout-link">
          Logout
        </Link>
      </aside>

      <main className="dashboard-content">

        <div className="recommendation-page-header">
          <div>
            <Link to="/company-dashboard" className="back-link">
              ← Back to Dashboard
            </Link>

            <h1>Recommended Students</h1>

            <p>
              Discover talented students who match your project requirements.
            </p>
          </div>

          <Link
            to={`/recommended-teams/${projectId}`}
            className="team-page-button"
          >
            View Recommended Teams →
          </Link>
        </div>

        {/* Project Information */}
        <section className="recommendation-project-info">
          <div>
            <span className="recommendation-label">CURRENT PROJECT</span>

            <h2>
              {project ? project.title : "Project Not Found"}
            </h2>

            <p>
              {project
                ? project.description
                : "The selected project could not be found in your saved projects."}
            </p>
          </div>

          {project && (
            <span className="recommendation-project-status">
              {project.status || "Active"}
            </span>
          )}

          {project && (
            <div className="recommendation-project-skills">
              <strong>Required Skills:</strong>

              <div className="recommendation-skill-list">
                {(project.skills || "")
                  .split(",")
                  .map((skill) => skill.trim())
                  .filter(Boolean)
                  .map((skill, index) => (
                    <span key={index}>{skill}</span>
                  ))}
              </div>
            </div>
          )}
        </section>

        {/* Recommendation Statistics */}
        <section className="recommendation-stats">

          <div className="recommendation-stat-card">
            <span className="recommendation-stat-icon">👨‍🎓</span>
            <div>
              <p>Total Recommendations</p>
              <h2>{students.length}</h2>
            </div>
          </div>

          <div className="recommendation-stat-card">
            <span className="recommendation-stat-icon">⭐</span>
            <div>
              <p>Shortlisted Students</p>
              <h2>{shortlistedStudents.length}</h2>
            </div>
          </div>

        </section>

        {/* Student Recommendations */}
        <section className="recommendation-results-section">

          <div className="recommendation-results-heading">
            <div>
              <h2>Individual Student Matches</h2>
              <p>Students ranked according to project requirements.</p>
            </div>

            <span className="ai-recommendation-tag">
              ✦ AI Powered Matching
            </span>
          </div>

          {loading ? (

            <div className="recommendation-empty-state">
              <h3>Generating AI Recommendations...</h3>
              <p>Analyzing student skills and project requirements.</p>
            </div>

          ) : error ? (

            <div className="recommendation-empty-state">
              <h3>Unable to Load Recommendations</h3>
              <p>{error}</p>
            </div>

          ) : students.length === 0 ? (

            <div className="recommendation-empty-state">
              <h3>No Recommendations Available Yet</h3>

              <p>
                No student matches were returned for this project.
              </p>

              <Link
                to="/post-project"
                className="recommendation-post-button"
              >
                + Post a Project
              </Link>
            </div>

          ) : (

            <div className="recommendation-student-list">

              {students.map((student) => {
                const studentId = student.studentId;
                const isShortlisted =
                  shortlistedStudents.includes(studentId);

                return (
                  <div
                    className="recommendation-student-card"
                    key={studentId}
                  >

                    <div className="recommendation-student-top">
                      <div>
                        <h3>{student.studentName}</h3>
                        <p>{student.college || "College not provided"}</p>
                      </div>

                      <div className="recommendation-match-score">
                        <strong>{student.matchPercentage}%</strong>
                        <span>Skill Match</span>
                      </div>
                    </div>

                    <p>{student.email || "Email not provided"}</p>

                    <div className="recommendation-skill-list">
                      {getStudentSkills(student.skills).map(
                        (skill, index) => (
                          <span key={index}>{skill}</span>
                        )
                      )}
                    </div>

                    <div className="recommendation-score-details">
                      <p>
                        <strong>AI Final Score:</strong>{" "}
                        {student.finalScore}%
                      </p>

                      <p>
                        <strong>Interest Score:</strong>{" "}
                        {student.interestScore}%
                      </p>
                    </div>

                    {student.matchedSkills?.length > 0 && (
                      <p>
                        <strong>Matched Skills:</strong>{" "}
                        {student.matchedSkills
                          .map((skill) => skill.name)
                          .join(", ")}
                      </p>
                    )}

                    {student.missingSkills?.length > 0 && (
                      <p>
                        <strong>Skills to Improve:</strong>{" "}
                        {student.missingSkills
                          .map((skill) => skill.name)
                          .join(", ")}
                      </p>
                    )}

                    <button
                      className={
                        isShortlisted
                          ? "recommendation-shortlisted-button"
                          : "recommendation-shortlist-button"
                      }
                      onClick={() => handleShortlist(studentId)}
                    >
                      {isShortlisted
                        ? "✓ Shortlisted"
                        : "+ Shortlist Student"}
                    </button>

                  </div>
                );
              })}

            </div>

          )}

        </section>

      </main>
    </div>
  );
}

export default RecommendedStudents;
