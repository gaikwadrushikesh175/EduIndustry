
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

function TeamScoreBar({ label, score }) {
  const value = Math.min(100, Math.max(0, Number(score) || 0));

  return (
    <div className="team-score-item">
      <div className="team-score-heading">
        <strong>{label}</strong>
        <span>{value.toFixed(2)}%</span>
      </div>

      <div className="team-score-track">
        <div
          className="team-score-fill"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function getStudentSkills(skills) {
  if (!Array.isArray(skills)) {
    return String(skills || "Not provided");
  }

  return skills
    .map((skill) =>
      typeof skill === "string" ? skill : skill?.name
    )
    .filter(Boolean)
    .join(", ");
}

function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const [shortlistedCandidates, setShortlistedCandidates] = useState([]);
  const [shortlistLoading, setShortlistLoading] = useState(true);

  const [shortlistedTeams, setShortlistedTeams] = useState([]);
  const [teamLoading, setTeamLoading] = useState(true);

  // Fetch actual student applications from MongoDB
  useEffect(() => {
    async function fetchApplications() {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/applications",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load applications"
          );
        }

        const receivedApplications = Array.isArray(data)
          ? data
          : data.applications || [];

        setApplications(receivedApplications);
      } catch (error) {
        console.error("Applications error:", error);
        setApplications([]);
      } finally {
        setLoading(false);
      }
    }

    fetchApplications();
  }, []);

  // Load AI-shortlisted students and teams from localStorage
  useEffect(() => {
    let cancelled = false;

    async function fetchShortlists() {
      let projects = [];

      try {
        const savedProjects = JSON.parse(
          localStorage.getItem("projects") || "[]"
        );

        projects = Array.isArray(savedProjects) ? savedProjects : [];
      } catch {
        projects = [];
      }

      // Load shortlisted individual students
      try {
        const studentResults = await Promise.all(
          projects.map(async (project) => {
            let savedIds = [];

            try {
              savedIds = JSON.parse(
                localStorage.getItem(`shortlisted-${project.id}`) || "[]"
              );
            } catch {
              return [];
            }

            if (!Array.isArray(savedIds) || savedIds.length === 0) {
              return [];
            }

            try {
              const response = await API.post(
                "/company-recommendations",
                {
                  id: project.id,
                  title: project.title,
                  description: project.description,
                  skills: project.skills,
                  duration: project.duration,
                  projectType: project.projectType
                }
              );

              const recommendations =
                response.data.recommendations || [];

              return recommendations
                .filter((student) =>
                  savedIds.some(
                    (id) => String(id) === String(student.studentId)
                  )
                )
                .map((student) => ({
                  ...student,
                  projectId: project.id,
                  projectTitle: project.title
                }));
            } catch (error) {
              console.error(
                `Unable to load shortlisted students for ${project.title}:`,
                error
              );
              return [];
            }
          })
        );

        if (!cancelled) {
          setShortlistedCandidates(studentResults.flat());
        }
      } catch (error) {
        console.error("Unable to load shortlisted students:", error);
      } finally {
        if (!cancelled) {
          setShortlistLoading(false);
        }
      }

      // Load shortlisted AI teams
      try {
        const teamResults = await Promise.all(
          projects.map(async (project) => {
            let savedTeamKeys = [];

            try {
              savedTeamKeys = JSON.parse(
                localStorage.getItem(
                  `shortlisted-team-${project.id}`
                ) || "[]"
              );
            } catch {
              return [];
            }

            if (
              !Array.isArray(savedTeamKeys) ||
              savedTeamKeys.length === 0 ||
              !project.skills?.trim()
            ) {
              return [];
            }

            try {
              const response = await API.post("/company-teams", {
                id: project.id,
                title: project.title,
                description: project.description,
                skills: project.skills,
                duration: project.duration,
                projectType: project.projectType
              });

              const teams = response.data.teams || [];

              return teams
                .filter((team) =>
                  savedTeamKeys.includes(team.teamKey)
                )
                .map((team) => ({
                  ...team,
                  projectId: project.id,
                  projectTitle: project.title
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

        const allTeams = teamResults.flat();

        allTeams.sort(
          (a, b) =>
            b.compatibilityScore - a.compatibilityScore
        );

        if (!cancelled) {
          setShortlistedTeams(allTeams);
        }
      } catch (error) {
        console.error("Unable to load shortlisted teams:", error);
      } finally {
        if (!cancelled) {
          setTeamLoading(false);
        }
      }
    }

    fetchShortlists();

    return () => {
      cancelled = true;
    };
  }, []);

  // Remove an individual student from the AI shortlist
  function removeShortlistedStudent(projectId, studentId) {
    const storageKey = `shortlisted-${projectId}`;

    try {
      const savedIds = JSON.parse(
        localStorage.getItem(storageKey) || "[]"
      );

      const updatedIds = savedIds.filter(
        (id) => String(id) !== String(studentId)
      );

      localStorage.setItem(storageKey, JSON.stringify(updatedIds));

      setShortlistedCandidates((previous) =>
        previous.filter(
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

  // Remove an AI team from the shortlist
  function removeShortlistedTeam(projectId, teamKey) {
    const storageKey = `shortlisted-team-${projectId}`;

    try {
      const savedKeys = JSON.parse(
        localStorage.getItem(storageKey) || "[]"
      );

      const updatedKeys = savedKeys.filter(
        (key) => key !== teamKey
      );

      localStorage.setItem(storageKey, JSON.stringify(updatedKeys));

      setShortlistedTeams((previous) =>
        previous.filter(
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

  // Update actual application status in MongoDB
  async function updateStatus(id, status) {
    try {
      setUpdatingId(id);

      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/applications/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update application"
        );
      }

      setApplications((previous) =>
        previous.map((app) =>
          app._id === id
            ? { ...app, status: data.status || status }
            : app
        )
      );
    } catch (error) {
      console.error("Status update error:", error);
      alert(error.message);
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

  return (
    <div className="dashboard applications-page">
      <aside className="sidebar">
        <h2>Company Portal</h2>

        <nav>
          <Link to="/company-dashboard">Dashboard</Link>
          <Link to="/company-profile">Company Profile</Link>
          <Link to="/post-project">Post Project</Link>
          <Link to="/manage-projects">My Projects</Link>
          <Link to="/applications" className="active-link">
            Applications
          </Link>
        </nav>

        <Link to="/" className="logout">
          Logout
        </Link>
      </aside>

      <main className="dashboard-content applications-content">
        <header className="dashboard-header applications-header">
          <div>
            <span className="applications-eyebrow">
              COMPANY WORKSPACE
            </span>
            <h1>Student Applications</h1>
            <p>
              Review applicants, manage AI shortlists, and track
              application decisions.
            </p>
          </div>
        </header>

        {/* Application Statistics */}
        <section className="application-stats">
          <div className="application-stat-card">
            <span className="application-stat-label">
              Total Applications
            </span>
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

        {/* AI Shortlisted Students */}
        <section className="applications-section applications-panel">
          <div className="applications-section-heading">
            <div>
              <span className="applications-eyebrow">
                AI RECOMMENDATIONS
              </span>
              <h2>Shortlisted Candidates</h2>
              <p>
                Students your company selected from individual AI
                recommendations.
              </p>
            </div>

            <Link
              to="/manage-projects"
              className="applications-section-link"
            >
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
                Visit Recommended Students and shortlist candidates
                for your projects.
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
                        <p>
                          {student.college || "College not provided"}
                        </p>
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
                        <strong>Project:</strong>{" "}
                        {student.projectTitle}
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

        {/* AI Shortlisted Teams */}
        <section className="applications-section applications-panel">
          <div className="applications-section-heading">
            <div>
              <span className="applications-eyebrow">
                TEAM RECOMMENDATIONS
              </span>
              <h2>Shortlisted AI Teams</h2>
              <p>
                Teams selected from your AI-generated team recommendations.
              </p>
            </div>

            <Link
              to="/manage-projects"
              className="applications-section-link"
            >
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
                View My Projects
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
                        <strong>Team Members:</strong> {team.totalMembers}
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
                        {team.members?.map((member) => (
                          <div
                            className="shortlisted-team-member"
                            key={member.id}
                          >
                            <strong>{member.name}</strong>
                            <span>
                              {getStudentSkills(member.skills)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="application-actions">
                    <button
                      className="reject-button"
                      onClick={() =>
                        removeShortlistedTeam(
                          team.projectId,
                          team.teamKey
                        )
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

        {/* Actual Student Applications from MongoDB */}
        <section className="applications-section applications-panel">
          <div className="applications-section-heading">
            <div>
              <span className="applications-eyebrow">
                APPLICATION MANAGEMENT
              </span>
              <h2>All Student Applications</h2>
              <p>
                Review applications submitted by students and update
                their status.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="empty-state">
              <h3>Loading applications...</h3>
            </div>
          ) : applications.length === 0 ? (
            <div className="empty-state">
              <h3>No applications available</h3>
              <p>Student applications will appear here.</p>
            </div>
          ) : (
            <div className="applications-list">
              {applications.map((app) => {
                const student = app.student || {};
                const project = app.project || {};

                const name = student.name || app.name || "Student";
                const email =
                  student.email || app.email || "Not provided";
                const college =
                  student.college || app.college || "Not provided";
                const skills =
                  student.skills || app.skills || "Not provided";
                const status = app.status || "Pending";
                const applicationId = app._id || app.id;

                return (
                  <div
                    className="application-card-modern"
                    key={applicationId}
                  >
                    <div className="application-details">
                      <div className="applicant-heading">
                        <div>
                          <h3>{name}</h3>
                          <p>{college}</p>
                        </div>

                        <span
                          className={`status-badge ${status.toLowerCase()}`}
                        >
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
                          <strong>Skills:</strong>{" "}
                          {getStudentSkills(skills)}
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
