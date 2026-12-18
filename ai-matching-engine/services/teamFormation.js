
const normalizeSkill = require("./skillNormalizer");

function generateTeam(project, students, maxTeamSize = 3) {

    const requiredSkills = project.requiredSkills;

    let selectedTeam = [];
    let coveredSkills = [];

    while (selectedTeam.length < maxTeamSize) {

        let bestStudent = null;
        let bestScore = 0;

        for (const student of students) {

            // Skip students already selected
            if (selectedTeam.includes(student)) {
                continue;
            }

            let score = 0;

            for (const required of requiredSkills) {

                const skillName = normalizeSkill(required.name);

                // Skip skills already covered
                if (coveredSkills.includes(skillName)) {
                    continue;
                }

                const studentSkill = student.skills.find(
                    skill => normalizeSkill(skill.name) === skillName
                );

                // Check whether the student meets the required level
                if (studentSkill && studentSkill.level >= required.requiredLevel) {
                    score += required.weight;
                }
            }

            if (score > bestScore) {
                bestScore = score;
                bestStudent = student;
            }
        }

        // Stop if no student can add new skills
        if (bestStudent === null) {
            break;
        }

        selectedTeam.push(bestStudent);

        // Update covered skills
        for (const required of requiredSkills) {

            const skillName = normalizeSkill(required.name);

            const studentSkill = bestStudent.skills.find(
                skill => normalizeSkill(skill.name) === skillName
            );

            if (
                studentSkill &&
                studentSkill.level >= required.requiredLevel &&
                !coveredSkills.includes(skillName)
            ) {
                coveredSkills.push(skillName);
            }
        }
    }

    const missingSkills = requiredSkills
        .filter(required =>
            !coveredSkills.includes(normalizeSkill(required.name))
        )
        .map(required => required.name);

    const coveragePercentage =
        requiredSkills.length === 0
            ? 0
            : (coveredSkills.length / requiredSkills.length) * 100;

    return {
        team: selectedTeam,
        coveredSkills,
        missingSkills,
        coveragePercentage: Number(coveragePercentage.toFixed(2))
    };
}

module.exports = generateTeam;
