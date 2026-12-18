
import { useEffect, useState } from "react";

function Recommendations() {
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedStudent, setSelectedStudent] = useState("All");
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        fetch("http://localhost:5000/api/recommendations")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch recommendations");
                }
                return response.json();
            })
            .then((data) => {
                setRecommendations(data);
                setLoading(false);
            })
            .catch((err) => {
                setError(err.message);
                setLoading(false);
            });
    }, []);

    const students = [
        ...new Map(
            recommendations.map((item) => [
                item.studentId,
                {
                    id: item.studentId,
                    name: item.studentName
                }
            ])
        ).values()
    ];

    const filteredRecommendations = recommendations.filter((project) => {
        const matchesStudent =
            selectedStudent === "All" ||
            String(project.studentId) === selectedStudent;

        const matchesSearch =
            project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            project.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
            project.studentName.toLowerCase().includes(searchTerm.toLowerCase());

        return matchesStudent && matchesSearch;
    });

    const getMatchClass = (score) => {
        if (score >= 75) return "match-high";
        if (score >= 50) return "match-medium";
        return "match-low";
    };

    if (loading) {
        return (
            <div className="recommendations-page">
                <div className="recommendations-message">
                    Loading recommendations...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="recommendations-page">
                <div className="recommendations-message error-message">
                    Unable to load recommendations: {error}
                </div>
            </div>
        );
    }

    return (
        <div className="recommendations-page">

            {/* Page Header */}
            <div className="recommendations-header">
                <div>
                    <h2>AI Project Recommendations</h2>
                    <p>
                        Intelligent project matching based on student skills,
                        interests and availability.
                    </p>
                </div>

                <div className="recommendation-count">
                    <strong>{filteredRecommendations.length}</strong>
                    <span>Recommendations</span>
                </div>
            </div>

            {/* Summary */}
            <div className="recommendation-summary">

                <div className="summary-card">
                    <span>Total Recommendations</span>
                    <h3>{recommendations.length}</h3>
                </div>

                <div className="summary-card">
                    <span>Total Students</span>
                    <h3>{students.length}</h3>
                </div>

                <div className="summary-card">
                    <span>Available Projects</span>
                    <h3>
                        {new Set(recommendations.map((item) => item.id)).size}
                    </h3>
                </div>

                <div className="summary-card">
                    <span>High Matches</span>
                    <h3>
                        {recommendations.filter(
                            (item) => item.finalScore >= 75
                        ).length}
                    </h3>
                </div>

            </div>

            {/* Filters */}
            <div className="recommendation-filters">

                <input
                    type="text"
                    placeholder="Search student, project or category..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <select
                    value={selectedStudent}
                    onChange={(e) => setSelectedStudent(e.target.value)}
                >
                    <option value="All">All Students</option>

                    {students.map((student) => (
                        <option key={student.id} value={String(student.id)}>
                            {student.name}
                        </option>
                    ))}
                </select>

            </div>

            {/* Recommendation Cards */}
            <div className="recommendation-list">

                {filteredRecommendations.length > 0 ? (

                    filteredRecommendations.map((project) => (

                        <div
                            className="recommendation-card"
                            key={`${project.studentId}-${project.id}`}
                        >

                            {/* Student Information */}
                            <div className="recommendation-student">
                                <div>
                                    <span className="student-label">
                                        RECOMMENDED FOR
                                    </span>
                                    <strong>{project.studentName}</strong>
                                </div>

                                <span className="student-id">
                                    ID: {project.studentId}
                                </span>
                            </div>

                            {/* Project Header */}
                            <div className="recommendation-top">

                                <div className="project-info">
                                    <h3>{project.title}</h3>
                                    <span className="project-category">
                                        {project.category}
                                    </span>
                                </div>

                                <div className={`match-score ${getMatchClass(project.finalScore)}`}>
                                    <strong>{project.finalScore}%</strong>
                                    <span>Overall Match</span>
                                </div>

                            </div>

                            {/* Score Details */}
                            <div className="score-details">

                                <div>
                                    <span>Skill Match</span>
                                    <strong>{project.matchPercentage}%</strong>
                                </div>

                                <div>
                                    <span>Interest Score</span>
                                    <strong>{project.interestScore}%</strong>
                                </div>

                                <div>
                                    <span>Duration Score</span>
                                    <strong>{project.durationScore}%</strong>
                                </div>

                                <div>
                                    <span>Project Duration</span>
                                    <strong>{project.durationWeeks} weeks</strong>
                                </div>

                            </div>

                            {/* Matched Skills */}
                            <div className="recommendation-section">
                                <h4>Matched Skills</h4>

                                <div className="skill-list">
                                    {project.matchedSkills?.length > 0 ? (
                                        project.matchedSkills.map((skill, index) => (
                                            <span className="matched-skill" key={index}>
                                                {skill.name} · {Math.round(skill.score)}%
                                            </span>
                                        ))
                                    ) : (
                                        <span className="empty-skill">
                                            No matching skills found
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Missing Skills */}
                            <div className="recommendation-section">
                                <h4>Skills to Improve</h4>

                                <div className="skill-list">
                                    {project.missingSkills?.length > 0 ? (
                                        project.missingSkills.map((skill, index) => (
                                            <span className="missing-skill" key={index}>
                                                {skill.name} · {skill.status}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="matched-skill">
                                            No skill gaps found
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Difficulty */}
                            <div className="recommendation-section">
                                <h4>Project Difficulty</h4>

                                <span className="difficulty-label">
                                    {project.difficulty?.level} (
                                    {project.difficulty?.score}%)
                                </span>
                            </div>

                            {/* Learning Roadmap */}
                            <div className="recommendation-section">
                                <h4>Learning Roadmap</h4>

                                {project.learningRoadmap?.length > 0 ? (
                                    <div className="roadmap-list">
                                        {project.learningRoadmap.map((item, index) => (
                                            <div className="roadmap-item" key={index}>
                                                <div className="roadmap-skill">
                                                    <strong>{item.skill}</strong>
                                                    <span>{item.status}</span>
                                                </div>

                                                <div className="roadmap-details">
                                                    <span>
                                                        Level {item.currentLevel} → Level {item.targetLevel}
                                                    </span>
                                                    <span className="priority-label">
                                                        {item.priority} Priority
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p>No learning roadmap required.</p>
                                )}
                            </div>

                            {/* AI Explanation */}
                            <div className="recommendation-section">
                                <h4>Why AI Recommended This Project</h4>

                                <ul className="explanation-list">
                                    {project.explanation?.map((item, index) => (
                                        <li key={index}>{item}</li>
                                    ))}
                                </ul>
                            </div>

                        </div>
                    ))

                ) : (
                    <div className="no-recommendations">
                        <h3>No recommendations found</h3>
                        <p>Try changing your search or student filter.</p>
                    </div>
                )}

            </div>
        </div>
    );
}

export default Recommendations;
