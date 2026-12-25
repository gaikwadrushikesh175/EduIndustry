
function generateLearningRoadmap(missingSkills) {

    const roadmap = missingSkills.map(skill => {

        let priority;

        if (skill.priority >= 4) {
            priority = "High";
        } else if (skill.priority >= 2) {
            priority = "Medium";
        } else {
            priority = "Low";
        }

        return {
            skill: skill.name,
            currentLevel: skill.currentLevel,
            targetLevel: skill.requiredLevel,
            priority: priority,
            status: skill.status
        };
    });

    // High priority skills first
    roadmap.sort((a, b) => {
        const priorityValue = {
            High: 3,
            Medium: 2,
            Low: 1
        };

        return priorityValue[b.priority] -
               priorityValue[a.priority];
    });

    return roadmap;
}

module.exports = generateLearningRoadmap;
