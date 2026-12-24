
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

const initialApplications = [
  {
    id: 1,
    name: "Rahul Patil",
    email: "rahul@gmail.com",
    college: "PICT Pune",
    skills: "React, JavaScript, HTML, CSS",
    project: "E-commerce Website"
  },
  {
    id: 2,
    name: "Priya Sharma",
    email: "priya@gmail.com",
    college: "COEP Pune",
    skills: "Python, Machine Learning",
    project: "AI Chatbot"
  },
  {
    id: 3,
    name: "Amit Deshmukh",
    email: "amit@gmail.com",
    college: "VIT Pune",
    skills: "Node.js, MongoDB, Express",
    project: "Student Portal"
  }
];

function TeamScoreBar({ label, score }) {
  const value = Math.min(
    100,
    Math.max(0, Number(score) || 0)
  );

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

function Applications() {
  const [applications, setApplications] = useState(() => {
    try {
      const saved = localStorage.getItem("applications");
      return saved ? JSON.parse(saved) : initialApplications;
    } catch {
      return initialApplications;
    }
  });

  const [shortlistedCandidates, setShortlistedCandidates] = useState([]);
  const [shortlistLoading, setShortlistLoading] = useState(true);

  const [shortlistedTeams, setShortlistedTeams] = useState([]);
  const [teamLoading, setTeamLoading] = useState(true);

  // Load shortlisted students and AI-generated teams
  useEffect(() => {
    let cancelled = false;

    async function fetchShortlists() {
      let projects = [];

      try {
        projects = JSON.parse(
          localStorage.getItem("projects") || "[]"
        );

        if (!Array.isArray(projects)) {
          projects = [];
        }
      } catch {
        projects = [];
      }

      // Load individual shortlisted students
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

      // Load shortlisted AI teams using stable teamKey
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

            if (!Array.isArray(savedTeamKeys)) {
              return [];
            }

            savedTeamKeys = savedTeamKeys.filter(
              (key) => typeof key === "string"
            );

            if (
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

  // Remove an individual student from shortlist
  function removeShortlistedStudent(projectId, studentId) {
    const storageKey = `shortlisted-${projectId}`;

    try {
      const savedIds = JSON.parse(
        localStorage.getItem(storageKey) || "[]"
      );

      const updatedIds = savedIds.filter(
        (id) => String(id) !== String(studentId)
      );

      localStorage.setItem(
        storageKey,
        JSON.stringify(updatedIds)
      );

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

  // Remove an AI team from shortlist
  function removeShortlistedTeam(projectId, teamKey) {
    const storageKey = `shortlisted-team-${projectId}`;

    try {
      const savedTeamKeys = JSON.parse(
        localStorage.getItem(storageKey) || "[]"
      );

      const updatedTeamKeys = savedTeamKeys.filter(
        (key) => key !== teamKey
      );

      localStorage.setItem(
        storageKey,
        JSON.stringify(updatedTeamKeys)
      );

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

  // Update actual application status
  function updateStatus(id, status) {
    const updatedApplications = applications.map((app) =>
      app.id === id ? { ...app, status } : app
    );

    setApplications(updatedApplications);

    localStorage.setItem(
      "applications",
      JSON.stringify(updatedApplications)
    );
  }

  // Format student skills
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

        {/* Page Header */}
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
            <h2>{totalApplications}</h2>
            <span className="application-stat-note">
              All received applications
            </span>
          </div>

          <div className="application-stat-card accepted-stat">
            <span className="application-stat-label">
              Accepted
            </span>
            <h2>{acceptedApplications}</h2>
            <span className="application-stat-note">
              Successfully accepted
            </span>
          </div>

          <div className="application-stat-card pending-stat">
            <span className="application-stat-label">
              Pending
            </span>
            <h2>{pendingApplications}</h2>
            <span className="application-stat-note">
              Awaiting your decision
            </span>
          </div>

          <div className="application-stat-card rejected-stat">
            <span className="application-stat-label">
              Rejected
            </span>
            <h2>{rejectedApplications}</h2>
            <span className="application-stat-note">
              Rejected applications
            </span>
          </div>

        </section>

        {/* Shortlisted Individual Students */}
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

        {/* Shortlisted AI Teams */}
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
                        <strong>Project:</strong>{" "}
                        {team.projectTitle}
                      </p>

                      <p>
                        <strong>Team Members:</strong>{" "}
                        {team.totalMembers}
                      </p>
                    </div>

                    <div className="team-compatibility">
                      <span>Overall Compatibility</span>
                      <strong>
                        {Number(
                          team.compatibilityScore || 0
                        ).toFixed(2)}%
                      </strong>
                    </div>

                    <div className="team-score-details">
                      <TeamScoreBar
                        label="Skill Coverage"
                        score={team.skillCoverage}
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

        {/* Actual Student Applications */}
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

          {applications.length === 0 ? (
            <div className="empty-state">
              <h3>No applications available</h3>
              <p>Student applications will appear here.</p>
            </div>
          ) : (
            <div className="applications-list">
              {applications.map((app) => (
                <div
                  className="application-card-modern"
                  key={app.id}
                >
                  <div className="application-details">

                    <div className="applicant-heading">
                      <div>
                        <h3>{app.name}</h3>
                        <p>{app.college}</p>
                      </div>

                      <span
                        className={`status-badge ${
                          (app.status || "Pending").toLowerCase()
                        }`}
                      >
                        {app.status || "Pending"}
                      </span>
                    </div>

                    <div className="application-info">
                      <p>
                        <strong>Email:</strong> {app.email}
                      </p>

                      <p>
                        <strong>College:</strong> {app.college}
                      </p>

                      <p>
                        <strong>Skills:</strong>{" "}
                        {getStudentSkills(app.skills)}
                      </p>

                      <p>
                        <strong>Applied Project:</strong> {app.project}
                      </p>
                    </div>

                  </div>

                  {(!app.status || app.status === "Pending") && (
                    <div className="application-actions">
                      <button
                        className="accept-button"
                        onClick={() =>
                          updateStatus(app.id, "Accepted")
                        }
                      >
                        Accept
                      </button>

                      <button
                        className="reject-button"
                        onClick={() =>
                          updateStatus(app.id, "Rejected")
                        }
                      >
                        Reject
                      </button>
                    </div>
                  )}

                </div>
              ))}
            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default Applications;
