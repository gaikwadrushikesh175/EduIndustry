
const projects = [
    {
        id: 101,
        title: "AI Healthcare Platform",

        category: "Artificial Intelligence",
        tags: ["AI", "Healthcare", "Machine Learning"],
        durationWeeks: 10,

        requiredSkills: [
            { name: "Python", weight: 4, requiredLevel: 3 },
            { name: "Machine Learning", weight: 5, requiredLevel: 4 },
            { name: "React", weight: 3, requiredLevel: 2 },
            { name: "MongoDB", weight: 2, requiredLevel: 2 }
        ]
    },

    {
        id: 102,
        title: "E-commerce Website",

        category: "Web Development",
        tags: ["Commerce", "Web development"],
        durationWeeks: 6,

        requiredSkills: [
            { name: "HTML", weight: 2, requiredLevel: 2 },
            { name: "CSS", weight: 3, requiredLevel: 2 },
            { name: "JavaScript", weight: 4, requiredLevel: 3 },
            { name: "React", weight: 4, requiredLevel: 2 },
            { name: "MongoDB", weight: 3, requiredLevel: 2 }
        ]
    },

    {
        id: 103,
        title: "Data Analysis System",

        category: "Data Science",
        tags: ["Data Analysis", "Vijulisation"],
        durationWeeks: 6,

        requiredSkills: [
            { name: "Python", weight: 5, requiredLevel: 3 },
            { name: "SQL", weight: 4, requiredLevel: 2 },
            { name: "Statistics", weight: 4, requiredLevel: 3 },
            { name: "Machine Learning", weight: 3, requiredLevel: 2 }
        ]
    }
];

module.exports = projects;
