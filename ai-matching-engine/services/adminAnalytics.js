
function generateAdminAnalytics(
    students,
    projects,
    faculty,
    recommendations
) {
    // Total platform statistics
    const totalStudents = students.length;
    const totalProjects = projects.length;
    const totalFaculty = faculty.length;

    // Recommendation statistics
    const totalRecommendations = recommendations.length;

    const averageMatchScore = totalRecommendations === 0
        ? 0
        : recommendations.reduce(
            (sum, recommendation) =>
                sum + recommendation.finalScore,
            0
        ) / totalRecommendations;

    // Count each actual project only once
    const difficultyDistribution = {};

    projects.forEach(project => {
        const difficulty = project.difficulty?.level;

        if (difficulty) {
            difficultyDistribution[difficulty] =
                (difficultyDistribution[difficulty] || 0) + 1;
        }
    });

    return {
        totalStudents,
        totalProjects,
        totalFaculty,
        totalRecommendations,
        averageMatchScore: Number(averageMatchScore.toFixed(2)),
        difficultyDistribution
    };
}

module.exports = generateAdminAnalytics;
