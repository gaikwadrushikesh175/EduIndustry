
import { Link, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import API from "../services/api";
import Sidebar from "../Components/Sidebar";

const skillAliases = {
  js: "javascript",
  reactjs: "react",
  node: "node.js",
  nodejs: "node.js",
  mongo: "mongodb",
  ml: "machine learning",
};

function normalizeSkill(skill) {
  const normalized = String(skill || "").trim().toLowerCase();
  return skillAliases[normalized] || normalized;
}

function ScoreBar({ label, score }) {
  const safeScore = Math.min(100, Math.max(0, Number(score) || 0));

  return (
    <div className="team-score-item">
      <div className="team-score-heading">
        <strong>{label}</strong>
        <span>{safeScore.toFixed(2)}%</span>
      </div>

      <div className="team-score-track">
        <div
          className="team-score-fill"
          style={{ width: `${safeScore}%` }}
        />
      </div>
    </div>
  );
}

function RecommendedTeams() {
  const { projectId } = useParams();

  const [project, setProject] = useState(null);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [shortlistedTeams, setShortlistedTeams] = useState([]);

  const resolvedProjectId = project?._id || project?.id || projectId;

  useEffect(() => {
    let cancelled = false;

    async function fetchTeams() {
      try {
        setLoading(true);
        setError("");

        const projects = JSON.parse(
          localStorage.getItem("projects") || "[]"
        );

        const selectedProject = (
          Array.isArray(projects) ? projects : []
        ).find(
          (item) =>
            String(item._id || item.id) === String(projectId)
        );

        if (!selectedProject) {
          setError("Project not found in your company portal.");
          return;
        }

        if (!selectedProject.skills?.trim()) {
          setError("Please add required skills to this project.");
          return;
        }

        const selId = selectedProject._id || selectedProject.id;

        setProject(selectedProject);

        const { data } = await API.get(
          `/recommendations/teams/${selId}`
        );

        if (cancelled) return;

        const recommendedTeams = [...(data.teams || [])].sort(
          (a, b) =>
            Number(b.compatibilityScore || 0) -
            Number(a.compatibilityScore || 0)
        );

        setTeams(recommendedTeams);

        const savedTeams = JSON.parse(
          localStorage.getItem(`shortlisted-team-${selId}`) || "[]"
        );

        setShortlistedTeams(
          Array.isArray(savedTeams)
            ? savedTeams.filter((key) => typeof key === "string")
            : []
        );
      } catch (err) {
        if (!cancelled) {
          console.error("Team recommendation error:", err);

          setError(
            err.response?.data?.message ||
              "Unable to generate team recommendations. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchTeams();

    return () => {
      cancelled = true;
    };
  }, [projectId]);

  function handleShortlistTeam(teamKey) {
    if (!teamKey) return;

    const isAlready = shortlistedTeams.includes(teamKey);

    const updated = isAlready
      ? shortlistedTeams.filter((key) => key !== teamKey)
      : [...shortlistedTeams, teamKey];

    setShortlistedTeams(updated);

    localStorage.setItem(
      `shortlisted-team-${resolvedProjectId}`,
      JSON.stringify(updated)
    );
  }

  function getMemberContributions(member) {
    const requiredSkills = String(project?.skills || "")
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    return requiredSkills.filter((required) =>
      (member.skills || []).some(
        (skill) =>
          normalizeSkill(skill.name) === normalizeSkill(required)
      )
    );
  }

  function getTeamExplanation(team) {
    const reasons = [];

    reasons.push(
      team.skillCoverage === 100
        ? "The team collectively covers all required project skills."
        : `The team covers ${team.skillCoverage}% of the required skills.`
    );

    reasons.push(
      team.proficiencyScore >= 70
        ? "Team members have strong proficiency in the required skills."
        : "The team has a reasonable skill foundation for this project."
    );

    if (team.missingSkills?.length === 0) {
      reasons.push("No required skills are missing from this team.");
    }

    return reasons;
  }

  function getTeamStrengths(team) {
    const strengths = [];

    (team.members || []).forEach((member) => {
      getMemberContributions(member).forEach((required) => {
        const match = (member.skills || []).find(
          (skill) =>
            normalizeSkill(skill.name) === normalizeSkill(required)
        );

        if (match && Number(match.level) >= 4) {
          strengths.push({
            name: required,
            member: member.name,
            level: match.level,
          });
        }
      });
    });

    return strengths;
  }

  return (
    <div className="dashboard">
      <Sidebar />

      <main className="dashboard-content">

        {/* Page Header */}
        <div className="recommendation-page-header">
          <div>
            <Link to="/company-dashboard" className="back-link">
              ← Back to Dashboard
            </Link>

            <h1>Recommended Teams</h1>

            <p>
              AI-generated teams based on your project requirements.
            </p>
          </div>

          <Link
            to={`/recommended-students/${resolvedProjectId}`}
            className="team-page-button"
          >
            View Individual Students →
          </Link>
        </div>

        {loading ? (
          <div className="loading-container">
            <p>Generating AI team recommendations...</p>
          </div>
        ) : error ? (
          <div className="error-message">
            {error}
          </div>
        ) : (
          <section className="recommended-teams-section">

            {/* Current Project */}
            <div className="current-project-card">
              <h3>Current Project</h3>

              <h2>{project?.title}</h2>

              <p>
                <strong>Project Type:</strong>{" "}
                {project?.projectType || "Not specified"}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                {project?.status || "Active"}
              </p>

              <p>{project?.description}</p>

              <h4>Required Skills</h4>

              <div className="required-skills-list">
                {(project?.skills || "")
                  .split(",")
                  .map((skill) => skill.trim())
                  .filter(Boolean)
                  .map((skill, index) => (
                    <span key={index} className="skill-tag">
                      {skill}
                    </span>
                  ))}
              </div>
            </div>

            {/* AI Team Recommendations */}
            <h3>AI Team Recommendations</h3>

            {teams.length === 0 ? (
              <div className="empty-state">
                <h3>No Teams Available</h3>
                <p>
                  No suitable teams could be generated for this project.
                  Please check student skill profiles.
                </p>
              </div>
            ) : (
              <>
                <p>
                  Found {teams.length} team recommendation
                  {teams.length !== 1 ? "s" : ""}.
                </p>

                {teams.map((team, index) => {
                  const strengths = getTeamStrengths(team);

                  const isShortlisted = shortlistedTeams.includes(
                    team.teamKey
                  );

                  const coveredSkills = team.coveredSkills || [];
                  const missingSkills = team.missingSkills || [];

                  return (
                    <div
                      className="recommended-team-card"
                      key={team.teamKey || index}
                    >
                      <h3>
                        {index === 0
                          ? "🏆 Best Recommended Team"
                          : `Recommended Team ${index + 1}`}
                      </h3>

                      <h4>
                        {team.teamName || "AI Recommended Team"}
                      </h4>

                      {/* Compatibility */}
                      <div className="team-compatibility">
                        <span>Overall Compatibility</span>

                        <strong>
                          {Number(
                            team.compatibilityScore || 0
                          ).toFixed(2)}%
                        </strong>
                      </div>

                      {/* Team Scores */}
                      <div className="team-score-details">
                        <ScoreBar
                          label="Skill Coverage"
                          score={team.skillCoverage}
                        />

                        <ScoreBar
                          label="Proficiency Score"
                          score={team.proficiencyScore}
                        />

                        <ScoreBar
                          label="Team Efficiency"
                          score={team.teamEfficiency}
                        />
                      </div>

                      {/* Team Summary */}
                      <div className="team-summary">
                        <p>
                          <strong>Team Members:</strong>{" "}
                          {team.totalMembers ?? team.members?.length ?? 0}
                        </p>

                        <p>
                          <strong>Skills Covered:</strong>{" "}
                          {coveredSkills.length}
                        </p>

                        <p>
                          <strong>Skills Missing:</strong>{" "}
                          {missingSkills.length}
                        </p>
                      </div>

                      {/* Explanation */}
                      <h4>Why This Team?</h4>

                      <ul>
                        {getTeamExplanation(team).map((reason, i) => (
                          <li key={i}>{reason}</li>
                        ))}
                      </ul>

                      {/* Team Strengths */}
                      <h4>💪 Team Strengths</h4>

                      <div className="team-strengths">
                        {strengths.length > 0 ? (
                          <ul>
                            {strengths.map((item, i) => (
                              <li key={i}>
                                {item.member} - {item.name} (Level{" "}
                                {item.level})
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p>
                            No advanced-level required skills identified yet.
                          </p>
                        )}
                      </div>

                      {/* Horizontal Team Member Cards */}
                      <h4 className="team-members-heading">
                        Team Members &amp; Skill Contributions
                      </h4>

                      <div className="team-member-cards">
                        {(team.members || []).map((member, memberIndex) => {
                          const contributions =
                            getMemberContributions(member);

                          const memberSkills = member.skills || [];

                          return (
                            <div
                              className="team-member-card"
                              key={member.id || member._id || memberIndex}
                            >
                              <div className="team-member-card-header">
                                <strong>{member.name || "Unnamed Student"}</strong>

                                <span className="team-member-count">
                                  {contributions.length}{" "}
                                  {contributions.length === 1
                                    ? "skill matched"
                                    : "skills matched"}
                                </span>
                              </div>

                              <div className="team-member-skills">
                                <strong>Skills:</strong>

                                <div className="team-member-skill-list">
                                  {memberSkills.length > 0 ? (
                                    memberSkills.map((skill, skillIndex) => (
                                      <span
                                        className="team-member-skill-tag"
                                        key={skillIndex}
                                      >
                                        {skill.name} (Level {skill.level})
                                      </span>
                                    ))
                                  ) : (
                                    <span className="no-member-skills">
                                      No skills recorded
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="team-member-contributions">
                                <strong>Required Skills Contributed:</strong>

                                <span>
                                  {contributions.length > 0
                                    ? contributions.join(", ")
                                    : "No direct match"}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Covered and Missing Skills */}
                      <div className="team-skill-summary">

                        <div className="team-skill-block covered-skills-block">
                          <h4>✓ Covered Skills</h4>

                          <div className="team-final-skill-list">
                            {coveredSkills.length > 0 ? (
                              coveredSkills.map((skill, i) => (
                                <span key={i} className="covered-skill-tag">
                                  {skill}
                                </span>
                              ))
                            ) : (
                              <p>No skills covered.</p>
                            )}
                          </div>
                        </div>

                        <div className="team-skill-block missing-skills-block">
                          <h4>! Missing Skills</h4>

                          <div className="team-final-skill-list">
                            {missingSkills.length > 0 ? (
                              missingSkills.map((skill, i) => (
                                <span key={i} className="missing-skill-tag">
                                  {skill}
                                </span>
                              ))
                            ) : (
                              <p>All required skills covered!</p>
                            )}
                          </div>
                        </div>

                      </div>

                      {/* Shortlist Button */}
                      <button
                        className={
                          isShortlisted
                            ? "recommendation-shortlisted-button"
                            : "recommendation-shortlist-button"
                        }
                        onClick={() =>
                          handleShortlistTeam(team.teamKey)
                        }
                        disabled={!team.teamKey}
                      >
                        {isShortlisted
                          ? "✓ Team Shortlisted"
                          : "+ Shortlist Team"}
                      </button>
                    </div>
                  );
                })}
              </>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default RecommendedTeams;
