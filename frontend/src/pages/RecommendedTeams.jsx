
import { Link, useParams } from "react-router-dom";
import { useState } from "react";

function RecommendedTeams() {
  const { projectId } = useParams();

  const [teams] = useState([]);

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
      </aside>

      <main className="dashboard-content">

        <div className="dashboard-header">
          <div>
            <h1>Recommended Teams</h1>
            <p>Automatically formed teams based on required skills.</p>
          </div>

          <Link
            to={`/recommended-students/${projectId}`}
            className="profile-link"
          >
            View Individual Students
          </Link>
        </div>

        <section className="recommendation-section">

          <h2>Team Recommendations</h2>

          {teams.length === 0 ? (
            <div className="empty-state">
              <h3>Team Recommendations Coming Soon</h3>
              <p>
                Recommended teams will appear here after
                team formation algorithm integration.
              </p>
            </div>
          ) : (
            teams.map((team) => (
              <div className="recommendation-card" key={team._id}>

                <h3>{team.teamName}</h3>

                <p>
                  Skill Coverage: {team.skillCoverage}%
                </p>

                <h4>Team Members</h4>

                {team.members.map((member) => (
                  <p key={member._id}>
                    {member.name} – {member.skills.join(", ")}
                  </p>
                ))}

                <button className="shortlist-button">
                  Shortlist Team
                </button>

              </div>
            ))
          )}

        </section>

      </main>
    </div>
  );
}

export default RecommendedTeams;
