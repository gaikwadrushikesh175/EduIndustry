
const normalizeSkill = require("./skillNormalizer");

function matchFaculty(project, faculty) {

    const recommendations = [];

    faculty.forEach(member => {

        let matchedSkills = [];
        let totalWeight = 0;
        let earnedWeight = 0;

        project.requiredSkills.forEach(required => {

            totalWeight += required.weight;

            const requiredSkill = normalizeSkill(required.name);

            const expertiseMatch = member.expertise.some(
                skill => normalizeSkill(skill) === requiredSkill
            );

            if (expertiseMatch) {

                matchedSkills.push(required.name);
                earnedWeight += required.weight;

            }
        });

        const matchPercentage = totalWeight === 0
            ? 0
            : (earnedWeight / totalWeight) * 100;

        recommendations.push({

            facultyId: member.id,
            facultyName: member.name,
            matchedSkills,
            matchPercentage: Number(matchPercentage.toFixed(2))

        });

    });

    // Sort faculty according to match percentage
    recommendations.sort(
        (a, b) => b.matchPercentage - a.matchPercentage
    );

    return recommendations;
}

module.exports = matchFaculty;