
import { Link, useParams } from "react-router-dom";
import { useState } from "react";

function RecommendedStudents() {
  const { projectId } = useParams();

  const [students] = useState([]);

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
            <h1>Recommended Students</h1>
            <p>Students matching your project requirements.</p>
          </div>

          <Link to={`/recommended-teams/${projectId}`}
            className="profile-link">
            View Recommended Teams
          </Link>
        </div>

        <section className="recommendation-section">

          <h2>Individual Student Recommendations</h2>

          {students.length === 0 ? (
            <div className="empty-state">
              <h3>Recommendations Coming Soon</h3>
              <p>
                Student recommendations will appear here
                after backend and matching algorithm integration.
              </p>
            </div>
          ) : (
            students.map((student) => (
              <div className="recommendation-card" key={student._id}>
                <h3>{student.name}</h3>
                <p>Email: {student.email}</p>
                <p>College: {student.college}</p>

                <p>
                  Skills: {student.skills.join(", ")}
                </p>

                <h3>{student.matchPercentage}% Match</h3>

                <button className="shortlist-button">
                  Shortlist Student
                </button>
              </div>
            ))
          )}

        </section>

      </main>
    </div>
  );
}

export default RecommendedStudents;
