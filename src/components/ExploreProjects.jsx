
import { useEffect, useState } from 'react';

function ExploreProjects({ onApply, applications = [] }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedProject, setSelectedProject] = useState(null);

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    // Fetch projects from MongoDB through backend
    useEffect(() => {
        async function fetchProjects() {
            try {
                const response = await fetch(
                    'http://localhost:5000/api/projects/public'
                );

                if (!response.ok) {
                    throw new Error('Failed to fetch projects');
                }

                const data = await response.json();

                if (!Array.isArray(data)) {
                    throw new Error('Invalid project data received');
                }

                const formattedProjects = data.map((project) => ({
                    ...project,
                    id: project._id,
                    category: project.category || project.projectType || 'Other',
                    skills: Array.isArray(project.skills)
                        ? project.skills
                        : (project.skills || '')
                            .split(',')
                            .map(skill => skill.trim())
                            .filter(Boolean)
                }));

                setProjects(formattedProjects);

            } catch (err) {
                console.error('Project fetching error:', err);
                setError(err.message || 'Unable to load projects');
            } finally {
                setLoading(false);
            }
        }

fetchProjects();

const interval = setInterval(fetchProjects, 10000);

return () => clearInterval(interval);
}, []);

    // Search and category filtering
    const filteredProjects = projects.filter((project) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            (project.title || '').toLowerCase().includes(search) ||
            (project.category || '').toLowerCase().includes(search) ||
            project.skills.some(skill =>
                skill.toLowerCase().includes(search)
            );

        const matchesCategory =
            selectedCategory === '' ||
            project.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    // Check whether student has already applied
    function hasApplied(projectId) {
    return applications.some(application =>
        String(application.projectId || application.project?._id || application.project) ===
        String(projectId)
    );
}

    // Apply for project
    function handleApply(project) {
        if (hasApplied(project.id)) {
            alert('You have already applied for this project!');
            return;
        }

        const confirmApply = window.confirm(
            `Are you sure you want to apply for ${project.title}?`
        );

        if (!confirmApply) return;

        if (typeof onApply === 'function') {
            onApply(project);
            setSuccessMessage('Application submitted successfully!');
        } else {
            alert('Application functionality is not connected yet.');
        }
    }

    return (
        <section className="explore-section" id="explore">

            <div className="section-heading">
                <div>
                    <h2>Explore Industry Projects</h2>
                    <p>
                        Discover projects and opportunities from industry partners.
                    </p>
                </div>
            </div>

            {/* Search and Category Filter */}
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

                    {[...new Set(projects.map(project => project.category))]
                        .filter(Boolean)
                        .map(category => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
                </select>

            </div>

            {/* Project Cards */}
            <div className="explore-projects-container">

                {loading && <p>Loading projects...</p>}

                {error && (
                    <p className="error-message">{error}</p>
                )}

                {!loading && !error && filteredProjects.length === 0 && (
                    <p>No projects found.</p>
                )}

                {!loading && !error && filteredProjects.map((project) => (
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
                            <span className="applied-label">
                                Applied
                            </span>
                        )}

                    </div>
                ))}

            </div>

            {/* Project Details */}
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

                    <h4>Duration</h4>
                    <p>{selectedProject.duration}</p>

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
                        disabled={hasApplied(selectedProject.id)}
                    >
                        {hasApplied(selectedProject.id)
                            ? 'Already Applied'
                            : 'Apply for Project'}
                    </button>

                </div>
            )}

        </section>
    );
}

export default ExploreProjects;
