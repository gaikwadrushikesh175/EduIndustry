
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

    // Project recommendation statistics
    const totalRecommendations = recommendations.length;

    const averageMatchScore = totalRecommendations === 0
        ? 0
        : recommendations.reduce(
            (sum, project) => sum + project.finalScore,
            0
        ) / totalRecommendations;

    // Difficulty distribution
    const difficultyDistribution = {};

    recommendations.forEach(project => {

        const difficulty = project.difficulty.level;

        difficultyDistribution[difficulty] =
            (difficultyDistribution[difficulty] || 0) + 1;

    });

    return {

        totalStudents,
        totalProjects,
        totalFaculty,
        totalRecommendations,

        averageMatchScore: Number(
            averageMatchScore.toFixed(2)
        ),

        difficultyDistribution

    };
}

module.exports = generateAdminAnalytics;
