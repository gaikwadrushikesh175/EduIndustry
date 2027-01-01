
const normalizeSkill = require("./skillNormalizer");
const generateLearningRoadmap = require("./learningRoadmap");

// 1. Calculate skill match and analyze skill gaps
function calculateRecommendation(student, project) {
    let totalWeight = 0;
    let earnedWeight = 0;

    const matchedSkills = [];
    const missingSkills = [];
    const unverifiedSkills = [];

    project.requiredSkills.forEach(required => {
        totalWeight += required.weight;

        const studentSkill = student.skills.find(
            s => normalizeSkill(s.name) === normalizeSkill(required.name)
        );

        // Skill is not listed by the student
        if (!studentSkill) {
            missingSkills.push({
                name: required.name,
                currentLevel: 0,
                requiredLevel: required.requiredLevel,
                priority: required.weight,
                status: "Missing"
            });

            return;
        }

        const level = Number(studentSkill.level);

        // Skill exists, but proficiency level is not provided
        if (!Number.isFinite(level) || level < 1 || level > 5) {
            unverifiedSkills.push({
                name: required.name,
                requiredLevel: required.requiredLevel,
                status: "Level Not Provided"
            });

            missingSkills.push({
                name: required.name,
                currentLevel: 0,
                requiredLevel: required.requiredLevel,
                priority: required.weight,
                status: "Level Not Provided"
            });

            return;
        }

        // Calculate proficiency score using actual skill level
        const skillScore = Math.min(
            level / required.requiredLevel,
            1
        ) * 100;

        earnedWeight += required.weight * (skillScore / 100);

        matchedSkills.push({
            name: required.name,
            level,
            requiredLevel: required.requiredLevel,
            score: skillScore
        });

        if (level < required.requiredLevel) {
            missingSkills.push({
                name: required.name,
                currentLevel: level,
                requiredLevel: required.requiredLevel,
                priority: required.weight,
                status: "Needs Improvement"
            });
        }
    });

    // Calculate weighted skill match percentage
    const matchPercentage = totalWeight === 0
        ? 0
        : (earnedWeight / totalWeight) * 100;

    // Sort skill gaps by priority
    missingSkills.sort((a, b) => b.priority - a.priority);

    // Calculate other scores
    const interestScore = calculateInterestScore(student, project);
    const durationScore = calculateDurationScore(student, project);
    const difficulty = estimateDifficulty(project.requiredSkills);

    // Calculate final recommendation score
    const finalScore =
        (matchPercentage * 0.70) +
        (interestScore * 0.20) +
        (durationScore * 0.10);

    // Generate learning roadmap
    const learningRoadmap = generateLearningRoadmap(missingSkills);

    // Generate recommendation explanation
    const explanation = generateExplanation(student, project, {
        matchedSkills,
        missingSkills,
        unverifiedSkills,
        interestScore,
        durationScore
    });

    return {
        ...project,
        matchPercentage: Number(matchPercentage.toFixed(2)),
        interestScore: Number(interestScore.toFixed(2)),
        durationScore: Number(durationScore.toFixed(2)),
        finalScore: Number(finalScore.toFixed(2)),
        matchedSkills,
        missingSkills,
        unverifiedSkills,
        difficulty,
        learningRoadmap,
        explanation
    };
}


// 2. Calculate student interest score
function calculateInterestScore(student, project) {
    const interests = (student.interests || []).map(normalizeSkill);

    if (interests.length === 0) {
        return 100;
    }

    const projectTags = [
        project.category || "",
        ...(project.tags || [])
    ].map(normalizeSkill);

    const matchedInterests = interests.filter(interest =>
        projectTags.includes(interest)
    );

    return (matchedInterests.length / interests.length) * 100;
}


// 3. Calculate project duration compatibility
function calculateDurationScore(student, project) {
    const availableWeeks = student.availableDurationWeeks;
    const projectWeeks = project.durationWeeks;

    if (
        !Number.isFinite(availableWeeks) ||
        !Number.isFinite(projectWeeks) ||
        availableWeeks <= 0 ||
        projectWeeks <= 0
    ) {
        return 100;
    }

    if (projectWeeks <= availableWeeks) {
        return 100;
    }

    return (availableWeeks / projectWeeks) * 100;
}


// 4. Estimate project difficulty
function estimateDifficulty(requiredSkills) {
    if (!requiredSkills || requiredSkills.length === 0) {
        return {
            score: 0,
            level: "Unknown"
        };
    }

    const skillCountScore = Math.min(
        requiredSkills.length * 5,
        30
    );

    const totalLevels = requiredSkills.reduce(
        (sum, skill) => sum + skill.requiredLevel,
        0
    );

    const averageLevel = totalLevels / requiredSkills.length;

    const levelScore = (averageLevel / 4) * 40;

    const highPriorityCount = requiredSkills.filter(
        skill => skill.weight >= 4
    ).length;

    const priorityScore = Math.min(
        highPriorityCount * 10,
        30
    );

    const difficultyScore =
        skillCountScore + levelScore + priorityScore;

    let level;

    if (difficultyScore <= 25) {
        level = "Beginner";
    } else if (difficultyScore <= 50) {
        level = "Intermediate";
    } else if (difficultyScore <= 75) {
        level = "Advanced";
    } else {
        level = "Expert";
    }

    return {
        score: Number(difficultyScore.toFixed(2)),
        level
    };
}


// 5. Generate recommendation explanation
function generateExplanation(student, project, recommendation) {
    const reasons = [];

    if (recommendation.matchedSkills.length > 0) {
        const skills = recommendation.matchedSkills.map(skill => skill.name);

        reasons.push(
            `Your verified skills include: ${skills.join(", ")}.`
        );
    }

    if (recommendation.unverifiedSkills.length > 0) {
        const skills = recommendation.unverifiedSkills.map(skill => skill.name);

        reasons.push(
            `Please provide proficiency levels for: ${skills.join(", ")}.`
        );
    }

    if (recommendation.interestScore > 0) {
        reasons.push(
            "This project matches your interests."
        );
    } else {
        reasons.push(
            "This project does not closely match your stated interests."
        );
    }

    if (recommendation.durationScore === 100) {
        reasons.push(
            "You have enough available time to complete this project."
        );
    } else {
        reasons.push(
            "This project may require more time than you currently have."
        );
    }

    const improvementSkills = recommendation.missingSkills
        .filter(skill =>
            skill.status === "Needs Improvement" ||
            skill.status === "Missing"
        )
        .map(skill => skill.name);

    if (improvementSkills.length > 0) {
        reasons.push(
            `You should develop or improve these skills: ${improvementSkills.join(", ")}.`
        );
    }

    if (
        recommendation.missingSkills.length === 0 &&
        recommendation.unverifiedSkills.length === 0
    ) {
        reasons.push(
            "You meet all the listed skill requirements."
        );
    }

    return reasons;
}


// 6. Generate and rank project recommendations
function generateRecommendations(student, projects) {
    const recommendations = projects.map(project =>
        calculateRecommendation(student, project)
    );

    recommendations.sort(
        (a, b) => b.finalScore - a.finalScore
    );

    return recommendations;
}


// Export functions
module.exports = {
    generateRecommendations,
    calculateRecommendation,
    calculateInterestScore,
    calculateDurationScore,
    estimateDifficulty,
    generateExplanation
};
