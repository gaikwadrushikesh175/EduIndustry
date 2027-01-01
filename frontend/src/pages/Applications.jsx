
import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import Sidebar from "../Components/Sidebar";

function TeamScoreBar({ label, score }) {
  const value = Math.min(100, Math.max(0, Number(score) || 0));
  return (
    <div className="team-score-item">
      <div className="team-score-heading">
        <strong>{label}</strong>
        <span>{value.toFixed(2)}%</span>
      </div>
      <div className="team-score-track">
        <div className="team-score-fill" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function getStudentSkills(skills) {
  if (!Array.isArray(skills)) return String(skills || "Not provided");
  return skills
    .map((skill) => (typeof skill === "string" ? skill : skill?.name))
    .filter(Boolean)
    .join(", ");
}

function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [shortlistedCandidates, setShortlistedCandidates] = useState([]);
  const [shortlistLoading, setShortlistLoading] = useState(true);

  const [shortlistedTeams, setShortlistedTeams] = useState([]);
  const [teamLoading, setTeamLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchApplications() {
      try {
        const { data } = await API.get("/applications");
        if (cancelled) return;
        const list = Array.isArray(data) ? data : data?.applications || [];
        setApplications(list);
      } catch (error) {
        if (!cancelled) {
          console.error("Applications error:", error);
          setApplications([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchApplications();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchShortlists() {
      let projects = [];

      try {
        const saved = JSON.parse(localStorage.getItem("projects") || "[]");
        projects = Array.isArray(saved) ? saved : [];
      } catch {
        projects = [];
      }

      // Load shortlisted individual candidates using the current API.
      try {
        const studentResults = await Promise.all(
          projects.map(async (project) => {
            const projectId = project._id || project.id;
            if (!projectId) return [];

            let savedIds = [];

            try {
              savedIds = JSON.parse(
                localStorage.getItem(`shortlisted-${projectId}`) || "[]"
              );
            } catch {
              return [];
            }

            if (!Array.isArray(savedIds) || savedIds.length === 0) return [];

            try {
              const { data } = await API.get(
                `/recommendations/students/${projectId}`
              );

              const recommendations = Array.isArray(data) ? data : [];

              return recommendations
                .filter((student) =>
                  savedIds.some(
                    (id) => String(id) === String(student._id)
                  )
                )
                .map((student) => ({
                  ...student,
                  studentId: student._id,
                  studentName: student.name,
                  projectId,
                  projectTitle: project.title,
                }));
            } catch (error) {
              console.error(
                `Unable to load shortlisted candidates for ${project.title}:`,
                error
              );
              return [];
            }
          })
        );

        if (!cancelled) {
          setShortlistedCandidates(studentResults.flat());
        }
      } finally {
        if (!cancelled) setShortlistLoading(false);
      }

      // Load shortlisted teams using the current team recommendation API.
      try {
        const teamResults = await Promise.all(
          projects.map(async (project) => {
            const projectId = project._id || project.id;
            if (!projectId) return [];

            let savedKeys = [];

            try {
              savedKeys = JSON.parse(
                localStorage.getItem(`shortlisted-team-${projectId}`) || "[]"
              );
            } catch {
              return [];
            }

            if (
              !Array.isArray(savedKeys) ||
              savedKeys.length === 0 ||
              !project.skills?.trim()
            ) {
              return [];
            }

            try {
              const { data } = await API.get(
                `/recommendations/teams/${projectId}`
              );

              return (data.teams || [])
                .filter((team) => savedKeys.includes(team.teamKey))
                .map((team) => ({
                  ...team,
                  projectId,
                  projectTitle: project.title,
                }));
            } catch (error) {
              console.error(
                `Unable to load shortlisted teams for ${project.title}:`,
                error
              );
              return [];
            }
          })
        );

        const allTeams = teamResults
          .flat()
          .sort(
            (a, b) =>
              Number(b.compatibilityScore || 0) -
              Number(a.compatibilityScore || 0)
          );

        if (!cancelled) setShortlistedTeams(allTeams);
      } finally {
        if (!cancelled) setTeamLoading(false);
      }
    }

    fetchShortlists();

    return () => {
      cancelled = true;
    };
  }, []);

  function removeShortlistedStudent(projectId, studentId) {
    const key = `shortlisted-${projectId}`;

    try {
      const savedIds = JSON.parse(localStorage.getItem(key) || "[]");

      localStorage.setItem(
        key,
        JSON.stringify(
          savedIds.filter((id) => String(id) !== String(studentId))
        )
      );

      setShortlistedCandidates((prev) =>
        prev.filter(
          (student) =>
            !(
              String(student.projectId) === String(projectId) &&
              String(student.studentId) === String(studentId)
            )
        )
      );
    } catch (error) {
      console.error("Unable to remove shortlisted student:", error);
    }
  }

  function removeShortlistedTeam(projectId, teamKey) {
    const key = `shortlisted-team-${projectId}`;

    try {
      const savedKeys = JSON.parse(localStorage.getItem(key) || "[]");

      localStorage.setItem(
        key,
        JSON.stringify(savedKeys.filter((key) => key !== teamKey))
      );

      setShortlistedTeams((prev) =>
        prev.filter(
          (team) =>
            !(
              String(team.projectId) === String(projectId) &&
              team.teamKey === teamKey
            )
        )
      );
    } catch (error) {
      console.error("Unable to remove shortlisted team:", error);
    }
  }

  async function updateStatus(id, status) {
    try {
      setUpdatingId(id);
      setActionError("");

      const { data } = await API.patch(
        `/applications/${id}/status`,
        { status }
      );

      setApplications((prev) =>
        prev.map((app) =>
          (app._id || app.id) === id
            ? { ...app, status: data.status || status }
            : app
        )
      );
    } catch (error) {
      console.error("Status update error:", error);
      setActionError(
        error.response?.data?.message ||
          error.message ||
          "Failed to update application."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  const totalApplications = applications.length;
  const acceptedApplications = applications.filter(
    (app) => app.status === "Accepted"
  ).length;
  const rejectedApplications = applications.filter(
    (app) => app.status === "Rejected"
  ).length;
  const pendingApplications = applications.filter(
    (app) => !app.status || app.status === "Pending"
  ).length;

  const visibleApplications = useMemo(() => {
    if (statusFilter === "All") return applications;

    return applications.filter(
      (app) => (app.status || "Pending") === statusFilter
    );
  }, [applications, statusFilter]);

  return (
    <div className="dashboard applications-page">
      <Sidebar />

      <main className="dashboard-content applications-content">
        <header className="dashboard-header applications-header">
          <div>
            <span className="applications-eyebrow">COMPANY WORKSPACE</span>
            <h1>Student Applications</h1>
            <p>
              Review applicants, manage AI shortlists, and track application
              decisions.
            </p>
          </div>
        </header>

        {actionError && (
          <p className="manage-projects-message error" role="alert">
            {actionError}
          </p>
        )}

        <section className="application-stats">
          <div className="application-stat-card">
            <span className="application-stat-label">Total Applications</span>
            <h2>{loading ? "..." : totalApplications}</h2>
            <span className="application-stat-note">
              All received applications
            </span>
          </div>

          <div className="application-stat-card accepted-stat">
            <span className="application-stat-label">Accepted</span>
            <h2>{loading ? "..." : acceptedApplications}</h2>
            <span className="application-stat-note">
              Successfully accepted
            </span>
          </div>

          <div className="application-stat-card pending-stat">
            <span className="application-stat-label">Pending</span>
            <h2>{loading ? "..." : pendingApplications}</h2>
            <span className="application-stat-note">
              Awaiting your decision
            </span>
          </div>

          <div className="application-stat-card rejected-stat">
            <span className="application-stat-label">Rejected</span>
            <h2>{loading ? "..." : rejectedApplications}</h2>
            <span className="application-stat-note">
              Rejected applications
            </span>
          </div>
        </section>

        <section className="applications-section applications-panel">
          <div className="applications-section-heading">
            <div>
              <span className="applications-eyebrow">AI RECOMMENDATIONS</span>
              <h2>Shortlisted Candidates</h2>
              <p>
                Students your company selected from individual AI
                recommendations.
              </p>
            </div>

            <Link to="/manage-projects" className="applications-section-link">
              View Projects
            </Link>
          </div>

          {shortlistLoading ? (
            <div className="empty-state">
              <h3>Loading shortlisted candidates...</h3>
            </div>
          ) : shortlistedCandidates.length === 0 ? (
            <div className="empty-state">
              <h3>No shortlisted candidates yet</h3>
              <p>
                Visit Recommended Students and shortlist candidates for your
                projects.
              </p>
              <Link
                to="/manage-projects"
                className="recommendation-post-button"
              >
                View My Projects
              </Link>
            </div>
          ) : (
            <div className="applications-list">
              {shortlistedCandidates.map((student) => (
                <div
                  className="application-card-modern"
                  key={`${student.projectId}-${student.studentId}`}
                >
                  <div className="application-details">
                    <div className="applicant-heading">
                      <div>
                        <h3>{student.studentName}</h3>
                        <p>{student.college || "College not provided"}</p>
                      </div>
                      <span className="status-badge accepted">
                        Shortlisted
                      </span>
                    </div>

                    <div className="application-info">
                      <p>
                        <strong>Email:</strong>{" "}
                        {student.email || "Email not provided"}
                      </p>
                      <p>
                        <strong>College:</strong>{" "}
                        {student.college || "Not provided"}
                      </p>
                      <p>
                        <strong>Skills:</strong>{" "}
                        {getStudentSkills(student.skills)}
                      </p>
                      <p>
                        <strong>Project:</strong> {student.projectTitle}
                      </p>
                    </div>

                    <div className="candidate-match-score">
                      <span>AI Match Score</span>
                      <strong>
                        {Number(student.finalScore || 0).toFixed(2)}%
                      </strong>
                    </div>
                  </div>

                  <div className="application-actions">
                    <button
                      className="reject-button"
                      onClick={() =>
                        removeShortlistedStudent(
                          student.projectId,
                          student.studentId
                        )
                      }
                    >
                      Remove Shortlist
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="applications-section applications-panel">
          <div className="applications-section-heading">
            <div>
              <span className="applications-eyebrow">
                TEAM RECOMMENDATIONS
              </span>
              <h2>Shortlisted AI Teams</h2>
              <p>Teams selected from your AI-generated team recommendations.</p>
            </div>

            <Link to="/manage-projects" className="applications-section-link">
              View Projects
            </Link>
          </div>

          {teamLoading ? (
            <div className="empty-state">
              <h3>Loading shortlisted teams...</h3>
            </div>
          ) : shortlistedTeams.length === 0 ? (
            <div className="empty-state">
              <h3>No shortlisted teams yet</h3>
              <p>
                Visit Recommended Teams and shortlist teams for your projects.
              </p>
              <Link
                to="/manage-projects"
                className="recommendation-post-button"
              >
                View Projects
              </Link>
            </div>
          ) : (
            <div className="applications-list">
              {shortlistedTeams.map((team) => (
                <div
                  className="application-card-modern team-application-card"
                  key={`${team.projectId}-${team.teamKey}`}
                >
                  <div className="application-details">
                    <div className="applicant-heading">
                      <div>
                        <h3>{team.teamName}</h3>
                        <p>{team.projectTitle}</p>
                      </div>
                      <span className="status-badge accepted">
                        Shortlisted Team
                      </span>
                    </div>

                    <div className="application-info">
                      <p>
                        <strong>Project:</strong> {team.projectTitle}
                      </p>
                      <p>
                        <strong>Team Members:</strong>{" "}
                        {team.totalMembers ?? team.members?.length ?? 0}
                      </p>
                    </div>

                    <div className="team-compatibility">
                      <span>Overall Compatibility</span>
                      <strong>
                        {Number(team.compatibilityScore || 0).toFixed(2)}%
                      </strong>
                    </div>

                    <div className="team-score-details">
                      <TeamScoreBar
                        label="Skill Coverage"
                        score={team.skillCoverage ?? team.coveragePercentage}
                      />
                      <TeamScoreBar
                        label="Proficiency Score"
                        score={team.proficiencyScore}
                      />
                      <TeamScoreBar
                        label="Team Efficiency"
                        score={team.teamEfficiency}
                      />
                    </div>

                    <div className="team-skills-summary">
                      <p>
                        <strong>Covered Skills:</strong>{" "}
                        {team.coveredSkills?.length
                          ? team.coveredSkills.join(", ")
                          : "None"}
                      </p>
                      <p>
                        <strong>Missing Skills:</strong>{" "}
                        {team.missingSkills?.length
                          ? team.missingSkills.join(", ")
                          : "All required skills covered!"}
                      </p>
                    </div>

                    <div className="shortlisted-team-members">
                      <h4>Team Members</h4>
                      <div className="team-member-list">
                        {team.members?.map((member, index) => (
                          <div
                            className="shortlisted-team-member"
                            key={member.id || member._id || index}
                          >
                            <strong>{member.name}</strong>
                            <span>{getStudentSkills(member.skills)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="application-actions">
                    <button
                      className="reject-button"
                      onClick={() =>
                        removeShortlistedTeam(team.projectId, team.teamKey)
                      }
                    >
                      Remove Team
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="applications-section applications-panel">
          <div className="applications-section-heading">
            <div>
              <span className="applications-eyebrow">
                APPLICATION MANAGEMENT
              </span>
              <h2>All Student Applications</h2>
              <p>
                Review applications submitted by students and update their
                status.
              </p>
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter applications by status"
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid var(--border-subtle)",
                background: "var(--bg-surface)",
                fontSize: "13px",
              }}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Accepted">Accepted</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {loading ? (
            <div className="empty-state">
              <h3>Loading applications...</h3>
            </div>
          ) : visibleApplications.length === 0 ? (
            <div className="empty-state">
              <h3>No applications available</h3>
              <p>Student applications will appear here.</p>
            </div>
          ) : (
            <div className="applications-list">
              {visibleApplications.map((app) => {
                const student = app.student || {};
                const project = app.project || {};
                const name = student.name || app.name || "Student";
                const email = student.email || app.email || "Not provided";
                const college = student.college || app.college || "Not provided";
                const skills = student.skills || app.skills || "Not provided";
                const status = app.status || "Pending";
                const applicationId = app._id || app.id;

                return (
                  <div className="application-card-modern" key={applicationId}>
                    <div className="application-details">
                      <div className="applicant-heading">
                        <div>
                          <h3>{name}</h3>
                          <p>{college}</p>
                        </div>
                        <span className={`status-badge ${status.toLowerCase()}`}>
                          {status}
                        </span>
                      </div>

                      <div className="application-info">
                        <p>
                          <strong>Email:</strong> {email}
                        </p>
                        <p>
                          <strong>College:</strong> {college}
                        </p>
                        <p>
                          <strong>Skills:</strong> {getStudentSkills(skills)}
                        </p>
                        <p>
                          <strong>Applied Project:</strong>{" "}
                          {project.title || app.projectTitle || "Project"}
                        </p>
                      </div>
                    </div>

                    {status === "Pending" && (
                      <div className="application-actions">
                        <button
                          className="accept-button"
                          disabled={updatingId === applicationId}
                          onClick={() =>
                            updateStatus(applicationId, "Accepted")
                          }
                        >
                          {updatingId === applicationId
                            ? "Updating..."
                            : "Accept"}
                        </button>

                        <button
                          className="reject-button"
                          disabled={updatingId === applicationId}
                          onClick={() =>
                            updateStatus(applicationId, "Rejected")
                          }
                        >
                          {updatingId === applicationId
                            ? "Updating..."
                            : "Reject"}
                        </button>
                      </div>
                    )}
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

export default Applications;
