import { Link, useParams } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import API from "../services/api";

function getStudentSkills(skills) {
  if (!Array.isArray(skills)) {
    return String(skills || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return skills.map((s) => (typeof s === "string" ? s : s?.name)).filter(Boolean);
}

function RecommendedStudents() {
  const { projectId } = useParams();

  const project = useMemo(() => {
    try {
      const projects = JSON.parse(localStorage.getItem("projects") || "[]");
      return (Array.isArray(projects) ? projects : []).find(
        (item) => String(item._id || item.id) === String(projectId)
      );
    } catch {
      return null;
    }
  }, [projectId]);

  const resolvedProjectId = project?._id || project?.id || projectId;

  const [shortlistedStudents, setShortlistedStudents] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(`shortlisted-${resolvedProjectId}`) || "[]");
    } catch {
      return [];
    }
  });

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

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
        const { data } = await API.post("/company-recommendations", {
          id: resolvedProjectId,
          title: project.title,
          description: project.description,
          skills: project.skills,
          duration: project.duration,
          projectType: project.projectType,
        });
        if (!cancelled) setStudents(data.recommendations || []);
      } catch (err) {
        if (!cancelled) {
          console.error("Recommendation error:", err);
          setError(
            err.response?.data?.message || "Unable to load AI recommendations. Please try again."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchRecommendations();
    return () => {
      cancelled = true;
    };
  }, [project, resolvedProjectId]);

  useEffect(() => {
    localStorage.setItem(`shortlisted-${resolvedProjectId}`, JSON.stringify(shortlistedStudents));
  }, [shortlistedStudents, resolvedProjectId]);

  function handleShortlist(studentId) {
    setShortlistedStudents((prev) =>
      prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId]
    );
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
        <Link to="/" className="logout">Logout</Link>
      </aside>

      <main className="dashboard-content">
        <div className="recommendation-page-header">
          <div>
            <Link to="/company-dashboard" className="back-link">← Back to Dashboard</Link>
            <h1>Recommended Students</h1>
            <p>Discover talented students who match your project requirements.</p>
          </div>
          <Link to={`/recommended-teams/${resolvedProjectId}`} className="team-page-button">
            View Recommended Teams →
          </Link>
        </div>

        <section className="recommendation-project-info">
          <div>
            <span className="recommendation-label">CURRENT PROJECT</span>
            <h2>{project ? project.title : "Project Not Found"}</h2>
            <p>
              {project
                ? project.description
                : "The selected project could not be found in your saved projects."}
            </p>
          </div>

          {project && (
            <>
              <span className="recommendation-project-status">{project.status || "Active"}</span>
              <div className="recommendation-project-skills">
                <strong>Required Skills:</strong>
                <div className="recommendation-skill-list">
                  {String(project.skills || "")
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .map((skill, idx) => (
                      <span key={`${skill}-${idx}`}>{skill}</span>
                    ))}
                </div>
              </div>
            </>
          )}
        </section>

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

        <section className="recommendation-results-section">
          <div className="recommendation-results-heading">
            <div>
              <h2>Individual Student Matches</h2>
              <p>Students ranked according to project requirements.</p>
            </div>
            <span className="ai-recommendation-tag">✦ AI Powered Matching</span>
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
              <p>No student matches were returned for this project.</p>
              <Link to="/post-project" className="recommendation-post-button">+ Post a Project</Link>
            </div>
          ) : (
            <div className="recommendation-student-list">
              {students.map((student) => {
                const studentId = student.studentId;
                const isShortlisted = shortlistedStudents.includes(studentId);

                return (
                  <div className="recommendation-student-card" key={studentId}>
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
                      {getStudentSkills(student.skills).map((skill, idx) => (
                        <span key={`${skill}-${idx}`}>{skill}</span>
                      ))}
                    </div>

                    <div className="recommendation-score-details">
                      <p><strong>AI Final Score:</strong> {student.finalScore}%</p>
                      <p><strong>Interest Score:</strong> {student.interestScore}%</p>
                    </div>

                    {student.matchedSkills?.length > 0 && (
                      <div className="recommendation-project-skills">
                        <strong>Matched Skills:</strong>
                        <div className="recommendation-skill-list">
                          {student.matchedSkills.map((s, idx) => (
                            <span key={idx}>{s.name}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    {student.missingSkills?.length > 0 && (
                      <div className="recommendation-project-skills">
                        <strong>Skills to Improve:</strong>
                        <div className="recommendation-skill-list">
                          {student.missingSkills.map((s, idx) => (
                            <span key={idx}>{s.name}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    <button
                      className={
                        isShortlisted
                          ? "recommendation-shortlisted-button"
                          : "recommendation-shortlist-button"
                      }
                      onClick={() => handleShortlist(studentId)}
                    >
                      {isShortlisted ? "✓ Shortlisted" : "+ Shortlist Student"}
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