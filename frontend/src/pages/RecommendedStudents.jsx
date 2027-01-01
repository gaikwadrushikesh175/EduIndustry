
import { Link, useParams } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import API from "../services/api";
import Sidebar from "../Components/Sidebar";

function getStudentSkills(skills) {
  if (!Array.isArray(skills)) {
    return String(skills || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  return skills
    .map((s) => (typeof s === "string" ? s : s?.name))
    .filter(Boolean);
}

// Get a consistent, unique student ID from the recommendation response.
function getStudentId(student) {
  const id =
    student.studentId?._id ||
    student.studentId ||
    student.student?._id ||
    student._id;

  return id ? String(id) : null;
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
  const shortlistStorageKey = `shortlisted-${resolvedProjectId}`;

  const [shortlistedStudents, setShortlistedStudents] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(shortlistStorageKey) || "[]"
      );

      return Array.isArray(saved)
        ? [...new Set(saved.filter(Boolean).map(String))]
        : [];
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

        const { data } = await API.get(
          `/recommendations/students/${resolvedProjectId}`
        );

        if (!cancelled) {
          const recommendations = Array.isArray(data)
            ? data
            : data.recommendations || [];

          setStudents(recommendations);

          // Log missing or duplicate IDs for debugging.
          const ids = recommendations.map(getStudentId);
          const validIds = ids.filter(Boolean);

          if (validIds.length !== ids.length) {
            console.warn(
              "Some recommendations have missing student IDs:",
              recommendations.filter((student) => !getStudentId(student))
            );
          }

          if (new Set(validIds).size !== validIds.length) {
            console.error(
              "Duplicate student IDs found in recommendation API response:",
              ids
            );
          }
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Recommendation error:", err);

          setError(
            err.response?.data?.message ||
              "Unable to load AI recommendations. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchRecommendations();

    return () => {
      cancelled = true;
    };
  }, [project, resolvedProjectId]);

  // Save shortlisted students separately for each project.
  useEffect(() => {
    localStorage.setItem(
      shortlistStorageKey,
      JSON.stringify(shortlistedStudents)
    );
  }, [shortlistedStudents, shortlistStorageKey]);

  // Toggle only the selected student's shortlist status.
  function handleShortlist(studentId) {
    if (!studentId) {
      console.error("Cannot shortlist student: Missing student ID.");
      return;
    }

    const id = String(studentId);

    setShortlistedStudents((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }

      return [...prev, id];
    });
  }

  return (
    <div className="dashboard">
      <Sidebar />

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
            to={`/recommended-teams/${resolvedProjectId}`}
            className="team-page-button"
          >
            View Recommended Teams →
          </Link>
        </div>

        <section className="recommendation-project-info current-project-card">
          <div className="current-project-top">
            <div>
              <span className="recommendation-label">CURRENT PROJECT</span>

              <h2>{project ? project.title : "Project Not Found"}</h2>

              {project?.projectType && (
                <span className="current-project-type">
                  {project.projectType}
                </span>
              )}
            </div>

            {project && (
              <span className="recommendation-project-status">
                {project.status || "Active"}
              </span>
            )}
          </div>

          <p className="current-project-description">
            {project
              ? project.description
              : "The selected project could not be found in your saved projects."}
          </p>

          {project && (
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
              <p>No student matches were returned for this project.</p>

              <Link
                to="/post-project"
                className="recommendation-post-button"
              >
                + Post a Project
              </Link>
            </div>
          ) : (
            <div className="recommendation-student-list">
              {students.map((student, index) => {
                const studentId = getStudentId(student);

                const isShortlisted =
                  studentId !== null &&
                  shortlistedStudents.includes(studentId);

                return (
                  <div
                    className="recommendation-student-card"
                    key={studentId || `student-${index}`}
                  >
                    <div className="recommendation-student-top">
                      <div>
                        <h3>{student.studentName}</h3>

                        <p>
                          {student.college || "College not provided"}
                        </p>
                      </div>

                      <div className="recommendation-match-score">
                        <strong>{student.matchPercentage}%</strong>
                        <span>Skill Match</span>
                      </div>
                    </div>

                    <p>{student.email || "Email not provided"}</p>

                    <div className="recommendation-skill-list">
                      {getStudentSkills(student.skills).map(
                        (skill, idx) => (
                          <span key={`${skill}-${idx}`}>{skill}</span>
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
                        {student.interestScore ?? 0}%
                      </p>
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
                      type="button"
                      className={
                        isShortlisted
                          ? "recommendation-shortlisted-button"
                          : "recommendation-shortlist-button"
                      }
                      onClick={() => handleShortlist(studentId)}
                      disabled={!studentId}
                      title={
                        studentId
                          ? ""
                          : "Student ID is missing. Cannot shortlist."
                      }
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
