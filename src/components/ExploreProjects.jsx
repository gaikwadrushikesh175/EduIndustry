import { useEffect, useState } from 'react';

function ExploreProjects({ onApply, applications }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedProject, setSelectedProject] = useState(null);

    const [successMessage, setSuccessMessage] = useState('');
    const projects = [
        {
            id: 1,
            category: 'Web Development',
            title: 'E-Commerce Platform',
            description: 'Develop an online shopping platform with product management and secure user authentication.',
            skills: ['React', 'Node.js', 'MongoDB']
        },
        {
            id: 2,
            category: 'Data Analytics',
            title: 'Customer Behaviour Analysis',
            description: 'Analyze customer data to identify purchasing patterns and generate useful business insights.',
            skills: ['Python', 'SQL', 'Power BI']
        },
        {
            id: 3,
            category: 'Artificial Intelligence',
            title: 'AI Chatbot Development',
            description: 'Create an intelligent chatbot that can understand user queries and provide relevant responses.',
            skills: ['Python', 'Machine Learning', 'NLP']
        }
    ];

    const filteredProjects = projects.filter((project) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            project.title.toLowerCase().includes(search) ||
            project.category.toLowerCase().includes(search) ||
            project.skills.some((skill) =>
                skill.toLowerCase().includes(search)
            );

        const matchesCategory =
            selectedCategory === '' ||
            project.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });
    function hasApplied(projectId) {
        return applications.some(
            application => application.id === projectId
        );
    }
    function handleApply(project) {
        if (hasApplied(project.id)) {
            alert('You have already applied for this project!');
            return;
        }

        const confirmApply = window.confirm(
            `Are you sure you want to apply for ${project.title}?`
        );

        if (!confirmApply) {
            return;
        }

        onApply(project);

        setSuccessMessage('Application submitted successfully!');
    }
    return (
        <section className="explore-section" id="explore">

            <div className="section-heading">
                <div>
                    <h2>Explore Industry Projects</h2>
                    <p>Discover projects and opportunities from industry partners.</p>
                </div>
            </div>

            <div className="explore-search">
                <input
                    type="text"
                    placeholder="Search projects by name or technology..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                >
                    <option value="">All Categories</option>
                    <option value="Web Development">Web Development</option>
                    <option value="Data Analytics">Data Analytics</option>
                    <option value="Artificial Intelligence">Artificial Intelligence</option>
                </select>
            </div>

            <div className="explore-projects-container">

                {filteredProjects.map((project) => (
                    <div className="explore-project-card" key={project.id}>

                        <span className="project-category">
                            {project.category}
                        </span>

                        <h3>{project.title}</h3>

                        <p>{project.description}</p>

                        <div className="project-skills">
                            {project.skills.map((skill) => (
                                <span key={skill}>{skill}</span>
                            ))}
                        </div>

                        <button onClick={() => {
                            setSelectedProject(project);
                            setSuccessMessage('');
                        }}>
                            View Details
                        </button>

                        {hasApplied(project.id) && (
                            <span className="applied-label">Applied</span>
                        )}

                    </div>
                ))}

            </div>
            {selectedProject && (
                <div className="project-details">

                    <h2>{selectedProject.title}</h2>
                    {successMessage && (
                        <p className="success-message">
                            {successMessage}
                        </p>
                    )}

                    <p>{selectedProject.description}</p>

                    <h4>Category</h4>
                    <p>{selectedProject.category}</p>

                    <h4>Required Skills</h4>

                    <div className="project-skills">
                        {selectedProject.skills.map((skill) => (
                            <span key={skill}>{skill}</span>
                        ))}
                    </div>

                    <button onClick={() => {
                        setSelectedProject(null);
                        setSuccessMessage('');
                    }}>
                        Close Details
                    </button>
                    <button
                        onClick={() => handleApply(selectedProject)}
                        disabled={applications.some(
                            application => application.title === selectedProject.title
                        )}
                    >
                        {applications.some(
                            application => application.title === selectedProject.title
                        )
                            ? 'Already Applied'
                            : 'Apply for Project'}
                    </button>

                </div>
            )}

        </section>
    );
}

export default ExploreProjects;