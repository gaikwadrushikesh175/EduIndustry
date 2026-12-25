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
        <div className="team-score-fill" style={{ width: `${safeScore}%` }} />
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

        const projects = JSON.parse(localStorage.getItem("projects") || "[]");
        const selectedProject = (Array.isArray(projects) ? projects : []).find(
          (item) => String(item._id || item.id) === String(projectId)
        );

        if (!selectedProject) {
          setError("Project not found.");
          return;
        }

        if (!selectedProject.skills?.trim()) {
          setError("Please add required skills to this project.");
          return;
        }

        const selId = selectedProject._id || selectedProject.id;
        setProject(selectedProject);

        const { data } = await API.post("/company-teams", {
          id: selId,
          title: selectedProject.title,
          description: selectedProject.description,
          skills: selectedProject.skills,
          duration: selectedProject.duration,
          projectType: selectedProject.projectType,
        });

        if (cancelled) return;

        const recommendedTeams = [...(data.teams || [])].sort(
          (a, b) => b.compatibilityScore - a.compatibilityScore
        );
        setTeams(recommendedTeams);

        const savedTeams = JSON.parse(localStorage.getItem(`shortlisted-team-${selId}`) || "[]");
        setShortlistedTeams(
          Array.isArray(savedTeams) ? savedTeams.filter((key) => typeof key === "string") : []
        );
      } catch (err) {
        if (!cancelled) {
          console.error("Team recommendation error:", err);
          setError(err.response?.data?.message || "Unable to generate team recommendations.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchTeams();
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  function handleShortlistTeam(teamKey) {
    const isAlready = shortlistedTeams.includes(teamKey);
    const updated = isAlready
      ? shortlistedTeams.filter((k) => k !== teamKey)
      : [...shortlistedTeams, teamKey];

    setShortlistedTeams(updated);
    localStorage.setItem(`shortlisted-team-${resolvedProjectId}`, JSON.stringify(updated));
  }

  function getMemberContributions(member) {
    const requiredSkills = String(project?.skills || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    return requiredSkills.filter((req) =>
      (member.skills || []).some((sk) => normalizeSkill(sk.name) === normalizeSkill(req))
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
      getMemberContributions(member).forEach((req) => {
        const match = (member.skills || []).find(
          (sk) => normalizeSkill(sk.name) === normalizeSkill(req)
        );
        if (match && Number(match.level) >= 4) {
          strengths.push({ name: req, member: member.name, level: match.level });
        }
      });
    });
    return strengths;
  }

  function getTeamWeaknesses(team) {
    const weaknesses = [];
    (team.members || []).forEach((member) => {
      getMemberContributions(member).forEach((req) => {
        const match = (member.skills || []).find(
          (sk) => normalizeSkill(sk.name) === normalizeSkill(req)
        );
        if (match && Number(match.level) <= 2) {
          weaknesses.push({ name: req, member: member.name, level: match.level });
        }
      });
    });
    return weaknesses;
  }

  const requiredSkillList = String(project?.skills || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="dashboard">
      <Sidebar />

      <main className="dashboard-content">
        <div className="recommendation-page-header">
          <div>
            <Link to="/company-dashboard" className="back-link">
              ← Back to Dashboard
            </Link>
            <h1>Recommended Teams</h1>
            <p>AI-generated teams based on your project requirements.</p>
          </div>
          <Link to={`/recommended-students/${resolvedProjectId}`} className="team-page-button">
            View Individual Students
          </Link>
        </div>

        {project && (
          <section className="recommendation-project-info current-project-card">
            <div className="current-project-top">
              <div>
                <span className="recommendation-label">CURRENT PROJECT</span>
                <h2>{project.title}</h2>
                {project.projectType && (
                  <span className="current-project-type">{project.projectType}</span>
                )}
              </div>
              <span className="recommendation-project-status">
                {project.status || "Active"}
              </span>
            </div>

            {project.description && (
              <p className="current-project-description">{project.description}</p>
            )}

            <div className="recommendation-project-skills">
              <strong>Required Skills:</strong>
              <div className="recommendation-skill-list">
                {requiredSkillList.map((skill, idx) => (
                  <span key={`${skill}-${idx}`}>{skill}</span>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="recommendation-section">
          <h2>AI Team Recommendations</h2>

          {loading ? (
            <div className="empty-state">
              <h3>Generating AI Teams...</h3>
              <p>Analyzing student skills and project requirements.</p>
            </div>
          ) : error ? (
            <div className="empty-state">
              <h3>Unable to Generate Teams</h3>
              <p>{error}</p>
            </div>
          ) : teams.length === 0 ? (
            <div className="empty-state">
              <h3>No Suitable Team Found</h3>
              <p>The recommendation algorithm could not find students who cover the required skills.</p>
            </div>
          ) : (
            <>
              <p>Found {teams.length} alternative team recommendations.</p>

              {teams.map((team, index) => {
                const isShortlisted = shortlistedTeams.includes(team.teamKey);
                const strengths = getTeamStrengths(team);
                const weaknesses = getTeamWeaknesses(team);

                return (
                  <div className="recommendation-card" key={team.teamKey}>
                    <h3>
                      {index === 0 ? "🏆 Best Recommended Team" : `Recommended Team ${index + 1}`}
                    </h3>
                    <h4>{team.teamName}</h4>

                    <div className="team-compatibility">
                      <span>Overall Compatibility</span>
                      <strong>{Number(team.compatibilityScore || 0).toFixed(2)}%</strong>
                    </div>

                    <div className="team-score-details">
                      <ScoreBar label="Skill Coverage" score={team.skillCoverage} />
                      <ScoreBar label="Proficiency Score" score={team.proficiencyScore} />
                      <ScoreBar label="Team Efficiency" score={team.teamEfficiency} />
                    </div>

                    <div className="team-summary">
                      <p><strong>Team Members:</strong> {team.totalMembers}</p>
                      <p><strong>Skills Covered:</strong> {team.coveredSkills?.length ?? 0}</p>
                      <p><strong>Skills Missing:</strong> {team.missingSkills?.length ?? 0}</p>
                    </div>

                    <h4>Why This Team?</h4>
                    <ul>
                      {getTeamExplanation(team).map((reason, i) => (
                        <li key={i}>{reason}</li>
                      ))}
                    </ul>

                    <h4>Team Strengths &amp; Weaknesses</h4>
                    <div className="team-strengths">
                      <h5>💪 Team Strengths</h5>
                      {strengths.length > 0 ? (
                        <ul>
                          {strengths.map((item, i) => (
                            <li key={i}>{item.member} - {item.name} (Level {item.level})</li>
                          ))}
                        </ul>
                      ) : (
                        <p>No advanced-level required skills identified yet.</p>
                      )}
                    </div>

                    <div className="team-weaknesses">
                      <h5>⚠️ Areas for Improvement</h5>
                      {weaknesses.length > 0 ? (
                        <ul>
                          {weaknesses.map((item, i) => (
                            <li key={i}>{item.member} - {item.name} (Level {item.level})</li>
                          ))}
                        </ul>
                      ) : (
                        <p>No major proficiency gaps identified.</p>
                      )}
                    </div>

                    <h4>Team Members &amp; Skill Contributions</h4>
                    {(team.members || []).map((member) => {
                      const contributions = getMemberContributions(member);
                      return (
                        <div key={member.id}>
                          <p><strong>{member.name}</strong></p>
                          <p>
                            <strong>Skills:</strong>{" "}
                            {(member.skills || [])
                              .map((s) => `${s.name} (Level ${s.level})`)
                              .join(", ")}
                          </p>
                          <p>
                            <strong>Required Skills Contributed:</strong>{" "}
                            {contributions.length > 0 ? contributions.join(", ") : "No direct match"}
                          </p>
                        </div>
                      );
                    })}

                    <h4>Covered Skills</h4>
                    <p>{team.coveredSkills?.length ? team.coveredSkills.join(", ") : "None"}</p>

                    <h4>Missing Skills</h4>
                    <p>
                      {team.missingSkills?.length
                        ? team.missingSkills.join(", ")
                        : "All required skills covered!"}
                    </p>

                    <button
                      className={
                        isShortlisted
                          ? "recommendation-shortlisted-button"
                          : "recommendation-shortlist-button"
                      }
                      onClick={() => handleShortlistTeam(team.teamKey)}
                    >
                      {isShortlisted ? "✓ Team Shortlisted" : "+ Shortlist Team"}
                    </button>
                  </div>
                );
              })}
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default RecommendedTeams;