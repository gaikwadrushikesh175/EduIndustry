
const projectProgress = [
    {
        id: 1,
        projectName: "AI Healthcare Platform",
        teamLeader: "Rahul",
        teamMembers: ["Rahul", "Priya", "Amit"],
        progress: 65,
        status: "In Progress",
        deadline: "2027-01-15",
        tasks: [
            { id: 1, title: "Requirement Analysis", weight: 20, status: "Completed" },
            { id: 2, title: "Frontend Development", weight: 20, status: "Completed" },
            { id: 3, title: "Backend Development", weight: 25, status: "Completed" },
            { id: 4, title: "AI Model Integration", weight: 35, status: "Pending" }
        ]
    },
    {
        id: 2,
        projectName: "E-commerce Website",
        teamLeader: "Sneha",
        teamMembers: ["Sneha", "Rohan"],
        progress: 100,
        status: "Completed",
        deadline: "2026-12-20",
        tasks: [
            { id: 1, title: "UI Design", weight: 20, status: "Completed" },
            { id: 2, title: "Frontend Development", weight: 30, status: "Completed" },
            { id: 3, title: "Backend Development", weight: 30, status: "Completed" },
            { id: 4, title: "Testing", weight: 20, status: "Completed" }
        ]
    },
    {
        id: 3,
        projectName: "Data Analysis System",
        teamLeader: "Amit",
        teamMembers: ["Amit", "Rahul"],
        progress: 30,
        status: "In Progress",
        deadline: "2027-01-25",
        tasks: [
            { id: 1, title: "Data Collection", weight: 30, status: "Completed" },
            { id: 2, title: "Data Cleaning", weight: 25, status: "Pending" },
            { id: 3, title: "Data Visualization", weight: 25, status: "Pending" },
            { id: 4, title: "Final Report", weight: 20, status: "Pending" }
        ]
    }
];

module.exports = projectProgress;
