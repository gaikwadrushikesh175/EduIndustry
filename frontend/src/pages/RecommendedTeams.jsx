
import { Link, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import API from "../services/api";

const skillAliases = {
  js: "javascript",
  reactjs: "react",
  node: "node.js",
  nodejs: "node.js",
  mongo: "mongodb",
  ml: "machine learning"
};

function normalizeSkill(skill) {
  const normalized = skill.trim().toLowerCase();
  return skillAliases[normalized] || normalized;
}

function RecommendedTeams() {
  const { projectId } = useParams();

  const [project, setProject] = useState(null);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [shortlistedTeams, setShortlistedTeams] = useState([]);

  useEffect(() => {
    async function fetchTeams() {
      try {
        setLoading(true);
        setError("");

        const projects = JSON.parse(
          localStorage.getItem("projects") || "[]"
        );

        const selectedProject = projects.find(
          item => String(item.id) === String(projectId)
        );

        if (!selectedProject) {
          setError("Project not found.");
          return;
        }

        if (!selectedProject.skills?.trim()) {
          setError("Please add required skills to this project.");
          return;
        }

        setProject(selectedProject);

        const response = await API.post("/company-teams", {
          id: selectedProject.id,
          title: selectedProject.title,
          description: selectedProject.description,
          skills: selectedProject.skills,
          duration: selectedProject.duration,
          projectType: selectedProject.projectType
        });

        const recommendedTeams = response.data.teams || [];

        recommendedTeams.sort(
          (a, b) => b.compatibilityScore - a.compatibilityScore
        );

        setTeams(recommendedTeams);

        const savedTeams = JSON.parse(
          localStorage.getItem(`shortlisted-team-${projectId}`) || "[]"
        );

        setShortlistedTeams(
          Array.isArray(savedTeams)
            ? savedTeams.filter(key => typeof key === "string")
            : []
        );

      } catch (err) {
        console.error("Team recommendation error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to generate team recommendations."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchTeams();
  }, [projectId]);

  function handleShortlistTeam(teamKey) {
    const isAlreadyShortlisted = shortlistedTeams.includes(teamKey);

    const updatedTeams = isAlreadyShortlisted
      ? shortlistedTeams.filter(key => key !== teamKey)
      : [...shortlistedTeams, teamKey];

    setShortlistedTeams(updatedTeams);

    localStorage.setItem(
      `shortlisted-team-${projectId}`,
      JSON.stringify(updatedTeams)
    );
  }

  function ScoreBar({ label, score }) {
    const safeScore = Math.min(
      100,
      Math.max(0, Number(score) || 0)
    );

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
          ></div>
        </div>
      </div>
    );
  }

  // Find required skills contributed by each member
  function getMemberContributions(member) {
    const requiredSkills = (project?.skills || "")
      .split(",")
      .map(skill => skill.trim())
      .filter(Boolean);

    return requiredSkills.filter(requiredSkill =>
      (member.skills || []).some(
        skill =>
          normalizeSkill(skill.name) === normalizeSkill(requiredSkill)
      )
    );
  }

  // Explain why the team was recommended
  function getTeamExplanation(team) {
    const explanations = [];

    if (team.skillCoverage === 100) {
      explanations.push(
        "The team collectively covers all required project skills."
      );
    } else {
      explanations.push(
        `The team covers ${team.skillCoverage}% of the required skills.`
      );
    }

    if (team.proficiencyScore >= 70) {
      explanations.push(
        "Team members have strong proficiency in the required skills."
      );
    } else {
      explanations.push(
        "The team has a reasonable skill foundation for this project."
      );
    }

    if (team.missingSkills.length === 0) {
      explanations.push(
        "No required skills are missing from this team."
      );
    }

    return explanations;
  }

  // Identify team strengths (skill level 4 or 5)
  function getTeamStrengths(team) {
    const strengths = [];

    team.members.forEach(member => {
      const contributions = getMemberContributions(member);

      contributions.forEach(requiredSkill => {
        const matchingSkill = (member.skills || []).find(
          skill =>
            normalizeSkill(skill.name) === normalizeSkill(requiredSkill)
        );

        if (matchingSkill && Number(matchingSkill.level) >= 4) {
          strengths.push({
            name: requiredSkill,
            member: member.name,
            level: matchingSkill.level
          });
        }
      });
    });

    return strengths;
  }

  // Identify skills needing improvement (level 1 or 2)
  function getTeamWeaknesses(team) {
    const weaknesses = [];

    team.members.forEach(member => {
      const contributions = getMemberContributions(member);

      contributions.forEach(requiredSkill => {
        const matchingSkill = (member.skills || []).find(
          skill =>
            normalizeSkill(skill.name) === normalizeSkill(requiredSkill)
        );

        if (matchingSkill && Number(matchingSkill.level) <= 2) {
          weaknesses.push({
            name: requiredSkill,
            member: member.name,
            level: matchingSkill.level
          });
        }
      });
    });

    return weaknesses;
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

        <div className="dashboard-header">
          <div>
            <h1>Recommended Teams</h1>
            <p>
              AI-generated teams based on your project requirements.
            </p>
          </div>

          <Link
            to={`/recommended-students/${projectId}`}
            className="profile-link"
          >
            View Individual Students
          </Link>
        </div>

        {project && (
          <section className="recommendation-project-info">
            <span className="recommendation-label">
              CURRENT PROJECT
            </span>

            <h2>{project.title}</h2>
            <p>{project.description}</p>

            <strong>Required Skills: </strong>
            {project.skills}
          </section>
        )}

        <section className="recommendation-section">

          <h2>AI Team Recommendations</h2>

          {loading ? (
            <div className="empty-state">
              <h3>Generating AI Teams...</h3>
              <p>
                Analyzing student skills and project requirements.
              </p>
            </div>
          ) : error ? (
            <div className="empty-state">
              <h3>Unable to Generate Teams</h3>
              <p>{error}</p>
            </div>
          ) : teams.length === 0 ? (
            <div className="empty-state">
              <h3>No Suitable Team Found</h3>
              <p>
                The recommendation algorithm could not find students
                who cover the required project skills.
              </p>
            </div>
          ) : (
            <>
              <p>
                Found {teams.length} alternative team recommendations.
              </p>

              {teams.map((team, index) => {
                const isShortlisted = shortlistedTeams.includes(
                  team.teamKey
                );

                const strengths = getTeamStrengths(team);
                const weaknesses = getTeamWeaknesses(team);

                return (
                  <div
                    className="recommendation-card"
                    key={team.teamKey}
                  >

                    <h3>
                      {index === 0
                        ? "🏆 Best Recommended Team"
                        : `Recommended Team ${index + 1}`}
                    </h3>

                    <h4>{team.teamName}</h4>

                    <div className="team-compatibility">
                      <span>Overall Compatibility</span>
                      <strong>
                        {Number(team.compatibilityScore || 0).toFixed(2)}%
                      </strong>
                    </div>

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

                    <div className="team-summary">
                      <p>
                        <strong>Team Members:</strong>{" "}
                        {team.totalMembers}
                      </p>

                      <p>
                        <strong>Skills Covered:</strong>{" "}
                        {team.coveredSkills.length}
                      </p>

                      <p>
                        <strong>Skills Missing:</strong>{" "}
                        {team.missingSkills.length}
                      </p>
                    </div>

                    <h4>Why This Team?</h4>

                    <ul>
                      {getTeamExplanation(team).map((reason, i) => (
                        <li key={i}>{reason}</li>
                      ))}
                    </ul>

                    <h4>Team Strengths & Weaknesses</h4>

                    <div className="team-strengths">
                      <h5>💪 Team Strengths</h5>

                      {strengths.length > 0 ? (
                        <ul>
                          {strengths.map((item, i) => (
                            <li key={i}>
                              {item.member} - {item.name} (Level {item.level})
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p>
                          No advanced-level required skills identified yet.
                        </p>
                      )}
                    </div>

                    <div className="team-weaknesses">
                      <h5>⚠️ Areas for Improvement</h5>

                      {weaknesses.length > 0 ? (
                        <ul>
                          {weaknesses.map((item, i) => (
                            <li key={i}>
                              {item.member} - {item.name} (Level {item.level})
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p>No major proficiency gaps identified.</p>
                      )}
                    </div>

                    <h4>Team Members & Skill Contributions</h4>

                    {team.members.map(member => {
                      const contributions = getMemberContributions(member);

                      return (
                        <div key={member.id}>
                          <p>
                            <strong>{member.name}</strong>
                          </p>

                          <p>
                            <strong>Skills:</strong>{" "}
                            {(member.skills || [])
                              .map(skill =>
                                `${skill.name} (Level ${skill.level})`
                              )
                              .join(", ")}
                          </p>

                          <p>
                            <strong>Required Skills Contributed:</strong>{" "}
                            {contributions.length > 0
                              ? contributions.join(", ")
                              : "No direct required skill match"}
                          </p>
                        </div>
                      );
                    })}

                    <h4>Covered Skills</h4>

                    <p>
                      {team.coveredSkills.length > 0
                        ? team.coveredSkills.join(", ")
                        : "None"}
                    </p>

                    <h4>Missing Skills</h4>

                    <p>
                      {team.missingSkills.length > 0
                        ? team.missingSkills.join(", ")
                        : "All required skills covered!"}
                    </p>

                    <button
                      className={
                        isShortlisted
                          ? "recommendation-shortlisted-button"
                          : "recommendation-shortlist-button"
                      }
                      onClick={() =>
                        handleShortlistTeam(team.teamKey)
                      }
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

      </main>
    </div>
  );
}

export default RecommendedTeams;
