
import { useEffect, useState } from "react";
import { apiFetch } from "../api";

function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await apiFetch("/api/dashboard");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch analytics."
          );
        }

        setAnalytics(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return <div className="content-card">Loading analytics...</div>;
  }

  if (error || !analytics) {
    return (
      <div className="content-card">
        {error || "Analytics data unavailable."}
      </div>
    );
  }

  const averageScore = Number(analytics.averageMatchScore) || 0;

  const scorePercentage =
    averageScore <= 1 ? averageScore * 100 : averageScore;

  const difficulty = analytics.difficultyDistribution || {};

  const difficultyData = Array.isArray(difficulty)
    ? difficulty.map((item) => ({
        label: item.label || item.difficulty || item.name,
        count: Number(item.count ?? item.total ?? 0)
      }))
    : Object.entries(difficulty).map(([label, count]) => ({
        label,
        count: Number(count) || 0
      }));

  const difficultyColors = {
    Beginner: "#16a34a",
    Intermediate: "#2864e8",
    Advanced: "#f59e0b"
  };

  const totalDifficultyProjects = difficultyData.reduce(
    (total, item) => total + item.count,
    0
  );

  return (
    <div className="analytics-page">

      <div className="analytics-heading">
        <h2>Platform Analytics</h2>
        <p>Monitor AI matching performance and platform activity.</p>
      </div>

      {/* KPI Cards */}
      <section className="stats-grid">

        <div className="stat-card">
          <h3>Total Recommendations</h3>
          <h2>{analytics.totalRecommendations ?? 0}</h2>
          <p className="analytics-positive">AI-generated matches</p>
        </div>

        <div className="stat-card">
          <h3>Average Match Score</h3>
          <h2>{scorePercentage.toFixed(2)}%</h2>
          <p className="analytics-positive">Average compatibility</p>
        </div>

        <div className="stat-card">
          <h3>Total Projects</h3>
          <h2>{analytics.totalProjects ?? 0}</h2>
          <p className="analytics-positive">Available projects</p>
        </div>

        <div className="stat-card">
          <h3>Total Students</h3>
          <h2>{analytics.totalStudents ?? 0}</h2>
          <p className="analytics-positive">Registered students</p>
        </div>

      </section>

      {/* Matching Performance */}
      <section className="content-card">

        <div className="analytics-section-heading">
          <div>
            <h2>AI Matching Performance</h2>
            <p>Average student-project compatibility score</p>
          </div>
        </div>

        <div className="analytics-bars">
          <div className="analytics-bar-item">

            <div className="analytics-bar-label">
              <span>Average Match Score</span>
              <strong>{scorePercentage.toFixed(2)}%</strong>
            </div>

            <div className="analytics-bar-track">
              <div
                className="analytics-bar-fill"
                style={{
                  width: `${Math.min(100, Math.max(0, scorePercentage))}%`,
                  background: "#2864e8"
                }}
              />
            </div>

          </div>
        </div>

      </section>

      {/* Difficulty and Platform Overview */}
      <div className="analytics-two-column">

        <section className="content-card">

          <h2>Project Difficulty</h2>
          <p className="analytics-subtitle">
            Distribution of available projects
          </p>

          <div className="analytics-bars">

            {difficultyData.length > 0 ? (
              difficultyData.map((item) => (
                <div className="analytics-bar-item" key={item.label}>

                  <div className="analytics-bar-label">
                    <span>{item.label}</span>
                    <strong>{item.count}</strong>
                  </div>

                  <div className="analytics-bar-track">
                    <div
                      className="analytics-bar-fill"
                      style={{
                        width: `${
                          totalDifficultyProjects > 0
                            ? (item.count / totalDifficultyProjects) * 100
                            : 0
                        }%`,
                        background:
                          difficultyColors[item.label] || "#2864e8"
                      }}
                    />
                  </div>

                </div>
              ))
            ) : (
              <p>No project difficulty data available yet.</p>
            )}

          </div>

          <div className="analytics-total">
            Total Projects: <strong>{analytics.totalProjects ?? 0}</strong>
          </div>

        </section>

        <section className="content-card">

          <h2>Platform Overview</h2>
          <p className="analytics-subtitle">
            Current platform statistics
          </p>

          <div className="application-list">

            <div className="application-item">
              <div className="application-label">
                <span className="application-dot accepted" />
                <span>Students</span>
              </div>
              <strong>{analytics.totalStudents ?? 0}</strong>
            </div>

            <div className="application-item">
              <div className="application-label">
                <span className="application-dot pending" />
                <span>Projects</span>
              </div>
              <strong>{analytics.totalProjects ?? 0}</strong>
            </div>

            <div className="application-item">
              <div className="application-label">
                <span className="application-dot rejected" />
                <span>Faculty</span>
              </div>
              <strong>{analytics.totalFaculty ?? 0}</strong>
            </div>

            <div className="application-item">
              <div className="application-label">
                <span className="application-dot accepted" />
                <span>Recommendations</span>
              </div>
              <strong>{analytics.totalRecommendations ?? 0}</strong>
            </div>

          </div>

        </section>

      </div>

    </div>
  );
}

export default Analytics;
