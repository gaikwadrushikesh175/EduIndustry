
const normalizeSkill = require("./skillNormalizer");

// Calculate team coverage and compatibility
function evaluateTeam(project, team, maxTeamSize = 3) {
    const requiredSkills = project.requiredSkills || [];

    const coveredSkills = [];
    let proficiencyTotal = 0;

    for (const required of requiredSkills) {
        const skillName = normalizeSkill(required.name);

        // Find the strongest student for this required skill
        let bestLevel = 0;

        for (const student of team) {
            const studentSkill = (student.skills || []).find(
                skill => normalizeSkill(skill.name) === skillName
            );

            if (
                studentSkill &&
                studentSkill.level >= required.requiredLevel &&
                studentSkill.level > bestLevel
            ) {
                bestLevel = studentSkill.level;
            }
        }

        if (bestLevel > 0) {
            coveredSkills.push(skillName);

            // Proficiency score out of 100
            proficiencyTotal += Math.min((bestLevel / 5) * 100, 100);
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

    const proficiencyScore =
        coveredSkills.length === 0
            ? 0
            : proficiencyTotal / coveredSkills.length;

    // Prefer smaller teams when skill coverage is equal
    const teamEfficiency =
        team.length === 0
            ? 0
            : ((maxTeamSize - team.length + 1) / maxTeamSize) * 100;

    // Final compatibility score
    const compatibilityScore =
        (coveragePercentage * 0.50) +
        (proficiencyScore * 0.30) +
        (teamEfficiency * 0.20);

    const teamKey = "team-" + team
    .map(student => String(student.id))
    .sort()
    .join("-");

return {
    team,
    teamKey,
    coveredSkills,
    missingSkills,
    coveragePercentage: Number(coveragePercentage.toFixed(2)),
    proficiencyScore: Number(proficiencyScore.toFixed(2)),
    teamEfficiency: Number(teamEfficiency.toFixed(2)),
    compatibilityScore: Number(compatibilityScore.toFixed(2))
};
}

// Generate one team using Greedy Algorithm
function generateTeam(project, students, maxTeamSize = 3) {
    const requiredSkills = project.requiredSkills || [];

    let selectedTeam = [];
    let coveredSkills = [];

    while (selectedTeam.length < maxTeamSize) {
        let bestStudent = null;
        let bestScore = 0;

        for (const student of students) {
            if (selectedTeam.includes(student)) {
                continue;
            }

            let score = 0;

            for (const required of requiredSkills) {
                const skillName = normalizeSkill(required.name);

                if (coveredSkills.includes(skillName)) {
                    continue;
                }

                const studentSkill = (student.skills || []).find(
                    skill => normalizeSkill(skill.name) === skillName
                );

                if (
                    studentSkill &&
                    studentSkill.level >= required.requiredLevel
                ) {
                    score += required.weight || 1;
                }
            }

            if (score > bestScore) {
                bestScore = score;
                bestStudent = student;
            }
        }

        if (bestStudent === null) {
            break;
        }

        selectedTeam.push(bestStudent);

        for (const required of requiredSkills) {
            const skillName = normalizeSkill(required.name);

            const studentSkill = (bestStudent.skills || []).find(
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

    return evaluateTeam(project, selectedTeam, maxTeamSize);
}

// Generate all possible student combinations

// Generate student combinations with minimum team size
function generateCombinations(students, maxTeamSize, minTeamSize = 2) {
    const combinations = [];

    function buildTeam(startIndex, currentTeam) {
        if (currentTeam.length >= minTeamSize) {
            combinations.push([...currentTeam]);
        }

        if (currentTeam.length === maxTeamSize) {
            return;
        }

        for (let i = startIndex; i < students.length; i++) {
            currentTeam.push(students[i]);

            buildTeam(i + 1, currentTeam);

            currentTeam.pop();
        }
    }

    buildTeam(0, []);

    return combinations;
}


// Check whether every team member contributes a required skill
function hasUniqueContribution(team, project) {
    if (team.length <= 1) {
        return true;
    }

    const fullTeamResult = evaluateTeam(project, team);

    for (let i = 0; i < team.length; i++) {
        const otherMembers = team.filter((_, index) => index !== i);

        const smallerTeamResult = evaluateTeam(project, otherMembers);

        if (
            fullTeamResult.coveredSkills.length ===
            smallerTeamResult.coveredSkills.length
        ) {
            return false;
        }
    }

    return true;
}

// Generate multiple alternative teams
function generateMultipleTeams(
    project,
    students,
    teamCount = 3,
    maxTeamSize = 3
) {
   const combinations = generateCombinations(
    students,
    maxTeamSize,
    2
);

    const teams = [];
    const usedCombinations = new Set();

    for (const combination of combinations) {
        const result = evaluateTeam(
            project,
            combination,
            maxTeamSize
        );

        // Ignore teams with zero skill coverage
        if (result.coveragePercentage === 0) {
            continue;
        }

        if (!hasUniqueContribution(combination, project)) {
            continue;
        }

        const combinationKey = combination
            .map(student => student.id)
            .sort((a, b) => a - b)
            .join("-");

        if (usedCombinations.has(combinationKey)) {
            continue;
        }

        usedCombinations.add(combinationKey);

        teams.push(result);
    }

    // Rank by compatibility, then coverage
    teams.sort((a, b) => {
        if (b.compatibilityScore !== a.compatibilityScore) {
            return b.compatibilityScore - a.compatibilityScore;
        }

        return b.coveragePercentage - a.coveragePercentage;
    });

    return teams.slice(0, teamCount);
}

module.exports = generateTeam;
module.exports.generateMultipleTeams = generateMultipleTeams;
