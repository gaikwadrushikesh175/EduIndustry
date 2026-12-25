
const student = require("./data/students");
const projects = require("./data/projects");
const teamStudents = require("./data/teamStudents");
const faculty = require("./data/faculty");
const matchFaculty = require("./services/facultyMatching");
const generateAdminAnalytics = require("./services/adminAnalytics");
const projectProgress = require("./data/projectProgress");
const generateProgressReport = require("./services/progressTracker");

const {
    generateRecommendations
} = require("./services/matchingEngine");

const generateTeam = require("./services/teamFormation");


// ==================================
// 1. GENERATE PROJECT RECOMMENDATIONS
// ==================================

const recommendations = generateRecommendations(
    student,
    projects
);


// ==================================
// 2. DISPLAY STUDENT DETAILS
// ==================================

console.log("\n==================================");
console.log("       AI MATCHING ENGINE");
console.log("==================================");

console.log("\nStudent:", student.name || "Student");

console.log(
    "Available Duration:",
    student.availableDurationWeeks,
    "weeks"
);

console.log("\nStudent Interests:");

if (student.interests && student.interests.length > 0) {
    student.interests.forEach(interest => {
        console.log("- " + interest);
    });
} else {
    console.log("- No interests specified");
}

console.log("\nStudent Skills:");

student.skills.forEach(skill => {
    console.log(`- ${skill.name} (Level ${skill.level})`);
});


// ==================================
// 3. DISPLAY PROJECT RECOMMENDATIONS
// ==================================

console.log("\n==================================");
console.log("     PROJECT RECOMMENDATIONS");
console.log("==================================");

recommendations.forEach((project, index) => {

    console.log("\n----------------------------------");
    console.log("Rank:", index + 1);
    console.log("Project:", project.title);
    console.log("----------------------------------");

    // Recommendation scores
    console.log(
        "Final Recommendation Score:",
        project.finalScore + "%"
    );

    console.log(
        "Skill Match:",
        project.matchPercentage + "%"
    );

    console.log(
        "Interest Match:",
        project.interestScore + "%"
    );

    console.log(
        "Duration Compatibility:",
        project.durationScore + "%"
    );

    // Project difficulty
    console.log("\nProject Difficulty:", project.difficulty.level);

    console.log(
        "Difficulty Score:",
        project.difficulty.score
    );

    // Matched skills
    console.log("\nMatched Skills:");

    if (project.matchedSkills.length === 0) {
        console.log("- No matching skills found");
    } else {
        project.matchedSkills.forEach(skill => {
            console.log(
                `- ${skill.name}: Level ${skill.level}/${skill.requiredLevel}`
            );
        });
    }

    // Skill gaps
    console.log("\nSkill Gaps:");

    if (project.missingSkills.length === 0) {
        console.log("- No skill gaps");
    } else {
        project.missingSkills.forEach(skill => {
            console.log(`- ${skill.name}: ${skill.status}`);
        });
    }

    // Learning roadmap
    console.log("\nLearning Roadmap:");

    if (!project.learningRoadmap ||
        project.learningRoadmap.length === 0) {

        console.log("- No skills to improve!");

    } else {

        project.learningRoadmap.forEach((item, index) => {

            console.log(`\n${index + 1}. ${item.skill}`);

            console.log("   Current Level:", item.currentLevel);
            console.log("   Target Level:", item.targetLevel);
            console.log("   Priority:", item.priority);
            console.log("   Status:", item.status);
        });
    }

    // Explanation
    console.log("\nWhy Recommended:");

    if (project.explanation &&
        project.explanation.length > 0) {

        project.explanation.forEach(reason => {
            console.log("- " + reason);
        });

    } else {
        console.log("- No explanation available");
    }

});


// ==================================
// 4. TEAM FORMATION
// ==================================

console.log("\n==================================");
console.log("       TEAM FORMATION ENGINE");
console.log("==================================");

// Select the top recommended project
const selectedProject = recommendations[0];

if (!selectedProject) {

    console.log("No recommended project available.");

} else {

    console.log("\nSelected Project:", selectedProject.title);

    // Generate team
    const teamResult = generateTeam(
        selectedProject,
        teamStudents,
        3
    );

    console.log("\nSelected Team Members:");

    if (teamResult.team.length === 0) {
        console.log("- No suitable team members found");
    } else {
        teamResult.team.forEach((member, index) => {

            console.log(`\n${index + 1}. ${member.name}`);

            console.log("   Skills:");

            member.skills.forEach(skill => {
                console.log(
                    `   - ${skill.name} (Level ${skill.level})`
                );
            });
        });
    }

    // Team skill coverage
    console.log("\nTeam Skill Coverage:");

    console.log(
        "Covered Skills:",
        teamResult.coveredSkills.join(", ") || "None"
    );

    console.log(
        "Missing Skills:",
        teamResult.missingSkills.join(", ") || "None"
    );

    console.log(
        "Coverage Percentage:",
        teamResult.coveragePercentage + "%"
    );
}

// ==================================
// 5. FACULTY MENTOR MATCHING
// ==================================

console.log("\n==================================");
console.log("      FACULTY MENTOR MATCHING");
console.log("==================================");

if (!selectedProject) {

    console.log("No project available for faculty matching.");

} else {

    const facultyRecommendations = matchFaculty(
        selectedProject,
        faculty
    );

    console.log("\nProject:", selectedProject.title);

    console.log("\nRecommended Faculty Mentors:");

    if (facultyRecommendations.length === 0) {

        console.log("- No faculty members available.");

    } else {

        facultyRecommendations.forEach((member, index) => {

            console.log(`\n${index + 1}. ${member.facultyName}`);

            console.log(
                "   Match Percentage:",
                member.matchPercentage + "%"
            );

            console.log(
                "   Matched Expertise:",
                member.matchedSkills.join(", ") || "None"
            );

        });
    }
}


// ==================================
// 6. ADMIN DASHBOARD ANALYTICS
// ==================================

console.log("\n==================================");
console.log("       ADMIN DASHBOARD");
console.log("==================================");

const analytics = generateAdminAnalytics(
    teamStudents,
    projects,
    faculty,
    recommendations
);

console.log("\nPlatform Statistics:");

console.log("Total Students:", analytics.totalStudents);
console.log("Total Projects:", analytics.totalProjects);
console.log("Total Faculty:", analytics.totalFaculty);

console.log(
    "Total Recommendations:",
    analytics.totalRecommendations
);

console.log(
    "\nAverage Recommendation Score:",
    analytics.averageMatchScore + "%"
);


// Difficulty distribution
console.log("\nProject Difficulty Distribution:");

for (const difficulty in analytics.difficultyDistribution) {

    console.log(
        `${difficulty}: ${analytics.difficultyDistribution[difficulty]} projects`
    );

}


// ==================================
// 7. PROJECT PROGRESS TRACKING
// ==================================

console.log("\n==================================");
console.log("      PROJECT PROGRESS TRACKING");
console.log("==================================");

const progressReport = generateProgressReport(projectProgress);

console.log("\nProject Statistics:");

console.log("Total Projects:", progressReport.totalProjects);

console.log(
    "Completed Projects:",
    progressReport.completedProjects
);

console.log(
    "Ongoing Projects:",
    progressReport.ongoingProjects
);

console.log(
    "Delayed Projects:",
    progressReport.delayedProjects
);

console.log(
    "Average Progress:",
    progressReport.averageProgress + "%"
);


// Individual Project Reports

console.log("\nIndividual Project Progress:");

projectProgress.forEach((project, index) => {

    console.log(`\n${index + 1}. ${project.projectName}`);

    console.log("   Team Leader:", project.teamLeader);

    console.log(
        "   Team Members:",
        project.teamMembers.join(", ")
    );

    console.log("   Progress:", project.progress + "%");

    console.log("   Status:", project.status);

    console.log("   Deadline:", project.deadline);

});


// ==================================
// 8. FINAL MESSAGE
// ==================================

console.log("\n==================================");
console.log("       ANALYSIS COMPLETED");
console.log("==================================");
