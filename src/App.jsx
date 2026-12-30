import './App.css';
import Login from './components/Login';
import Register from './components/Register';
import { useState, useEffect } from 'react';
import ExploreProjects from './components/ExploreProjects';
import Profile from './components/Profile';
import Sidebar from './components/Sidebar';

function App() {
  const [loggedInUser, setLoggedInUser] = useState(() => {
    const savedUser = localStorage.getItem('loggedInUser');

    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [currentPage, setCurrentPage] = useState(() => {
    const loggedInUser = localStorage.getItem('loggedInUser');

    return loggedInUser ? 'dashboard' : 'login';
  });
  function handleNavigation(page) {
    if (page === 'dashboard') {
      const savedUser = localStorage.getItem('loggedInUser');

      setLoggedInUser(
        savedUser ? JSON.parse(savedUser) : null
      );
    }

    setCurrentPage(page);
  }
  function handleLogout() {
    localStorage.removeItem('loggedInUser');
    setCurrentPage('login');
  }
  const [selectedRecommendedProject, setSelectedRecommendedProject] = useState(null);
  const [applicationSearch, setApplicationSearch] = useState('');
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [applicationFilter, setApplicationFilter] = useState('All');
  const [totalProjects, setTotalProjects] = useState(0);


  const [applications, setApplications] = useState([]);
  const [recommendedProjects, setRecommendedProjects] = useState([]);
  const [recommendationsLoading, setRecommendationsLoading] = useState(true);
  useEffect(() => {
    async function fetchApplications() {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const response = await fetch(
          'http://localhost:5000/api/applications/mine',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch applications');
        }

        const data = await response.json();

        const formattedApplications = data.map((application) => ({
          id: application._id,
          projectId: application.project?._id || application.project,
          title: application.project?.title || 'Project',
          description: application.project?.description || '',
          skills: typeof application.project?.skills === 'string'
            ? application.project.skills.split(',').map(s => s.trim())
            : [],
          status: application.status,
          appliedDate: new Date(application.createdAt).toLocaleDateString(),
          company: application.project?.company?.companyName || 'Industry Partner'
        }));

        setApplications(formattedApplications);

      } catch (error) {
        console.error('Applications loading error:', error);
      }
    }

    fetchApplications();

    const interval = setInterval(fetchApplications, 10000);

    return () => clearInterval(interval);
  }, []);
  useEffect(() => {
    async function fetchRecommendations() {
      try {
        const token = localStorage.getItem('token');

        if (!token) return;

        const response = await fetch(
          'http://localhost:5000/api/recommendations/projects/student',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch recommendations');
        }

        const data = await response.json();
        setRecommendedProjects(
          data.filter(project => Number(project.matchPercentage) >= 75)
        );
      } catch (error) {
        console.error('Recommendations loading error:', error);
      } finally {
        setRecommendationsLoading(false);
      }
    }

    fetchRecommendations();

    const interval = setInterval(fetchRecommendations, 10000);

    return () => clearInterval(interval);
  }, []);

  const appliedCount = applications.length;

  const pendingCount = applications.filter(
    application => application.status === 'Pending'
  ).length;

  const shortlistedCount = applications.filter(
    application => application.status === 'Shortlisted'
  ).length;

  const filteredApplications = applications.filter((application) => {
    const matchesStatus =
      applicationFilter === 'All' ||
      application.status === applicationFilter;

    const matchesSearch =
      application.title.toLowerCase().includes(
        applicationSearch.toLowerCase()
      );

    return matchesStatus && matchesSearch;
  });
  const pendingApplications = applications.filter(
    application => application.status === 'Pending'
  ).length;

  const shortlistedApplications = applications.filter(
    application => application.status === 'Shortlisted'
  ).length;

  const rejectedApplications = applications.filter(
    application => application.status === 'Rejected'
  ).length;


  async function handleApply(project) {
    try {
      const token = localStorage.getItem('token');

      const response = await fetch(
        'http://localhost:5000/api/applications',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            projectId: project._id || project.id,
            coverLetter: ''
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Application failed');
      }

      const newApplication = {
        id: data._id,
        projectId: data.project,
        title: project.title,
        description: project.description,
        skills: project.skills,
        status: data.status || 'Pending',
        appliedDate: new Date(data.createdAt).toLocaleDateString(),
        company: 'Industry Partner'
      };

      setApplications(prev => [newApplication, ...prev]);

      alert('Application submitted successfully!');

    } catch (error) {
      alert(error.message || 'Something went wrong');
      console.error('Application error:', error);
    }
  }

  return (
    <>
      {currentPage === 'login' && (
        <Login onNavigate={handleNavigation} />
      )}

      {currentPage === 'register' && (
        <Register onNavigate={handleNavigation} />
      )}

      {currentPage === 'dashboard' && (
        <div className="app-layout">
          <Sidebar onLogout={handleLogout} />

          <main className="main-content" id="dashboard">

            <header className="dashboard-header">
              <div>
                <h1>Welcome back, {loggedInUser?.fullName || 'Student'}! 👋</h1>
                <p>Here's what's happening with your projects today.</p>
              </div>
            </header>
            <Profile loggedInUser={loggedInUser} />
            <section className="stats-container">

              <div className="stat-card">
                <p>Total Projects</p>
                <h2>{totalProjects}</h2>
                <span>Available opportunities</span>
              </div>

              <div className="stat-card">
                <p>Applied Projects</p>
                <h2>{appliedCount}</h2>
                <span>Your applications</span>
              </div>

              <div className="stat-card">
                <p>Shortlisted</p>
                <h2>{shortlistedCount}</h2>
                <span>Projects shortlisted</span>
              </div>

              <div className="stat-card">
                <p>Pending Applications</p>
                <h2>{pendingCount}</h2>
                <span>Awaiting response</span>
              </div>

              <div className="stat-card">
                <p>Rejected Applications</p>
                <h2>{rejectedApplications}</h2>
                <span>Applications not selected</span>
              </div>

            </section>


            <section className="projects-section" id="recommended">

              <div className="section-heading">
                <div>
                  <h2>AI Recommended Projects</h2>
                  <p>Projects matched to your skills and interests.</p>
                </div>

                <a href="#explore">View All</a>
              </div>

              <div className="projects-container">

                {recommendationsLoading && <p>Loading recommendations...</p>}

                {!recommendationsLoading && recommendedProjects.length === 0 && (
                  <p>No recommendations available yet. Update your profile skills and interests.</p>
                )}

                {!recommendationsLoading && recommendedProjects.map(project => (
                  <div className="project-card" key={project._id}>

                    <span className="project-category">
                      {project.category}
                    </span>

                    <h3>{project.title}</h3>

                    <p>{project.description}</p>

                    <p>Company: {project.company}</p>

                    <p>AI Match: {project.matchPercentage}%</p>

                    <div className="project-skills">
                      {project.skills.map(skill => (
                        <span key={skill}>{skill}</span>
                      ))}
                    </div>

                    <button onClick={() => setSelectedRecommendedProject(project)}>
                      View Details
                    </button>

                  </div>
                ))}

              </div>

              {selectedRecommendedProject && (
                <div className="project-details">

                  <h2>{selectedRecommendedProject.title}</h2>

                  <h4>AI Match</h4>
                  <p>{selectedRecommendedProject.matchPercentage}%</p>

                  <h4>Company</h4>
                  <p>{selectedRecommendedProject.company}</p>

                  <h4>Description</h4>
                  <p>{selectedRecommendedProject.description}</p>

                  <h4>Required Skills</h4>
                  <div className="project-skills">
                    {selectedRecommendedProject.skills.map(skill => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>

                  <h4>AI Explanation</h4>
                  {selectedRecommendedProject.explanation?.map((reason, index) => (
                    <p key={index}>{reason}</p>
                  ))}

                  <button
                    onClick={() => handleApply(selectedRecommendedProject)}
                    disabled={applications.some(app =>
                      String(app.projectId) === String(selectedRecommendedProject._id)
                    )}
                  >
                    {applications.some(app =>
                      String(app.projectId) === String(selectedRecommendedProject._id)
                    ) ? 'Already Applied' : 'Apply for Project'}
                  </button>

                  <button onClick={() => setSelectedRecommendedProject(null)}>
                    Close Details
                  </button>

                </div>
              )}

            </section>

            <section className="activity-section" id="applications">

              <div className="section-heading">
                <div>
                  <h2>My Applications</h2>
                  <p>
                    Showing {filteredApplications.length} of {applications.length} applications
                  </p>
                  <p>Track and manage all your submitted project applications.</p>
                  <div className="application-summary">
                    <div className="application-summary-card">
                      <p>Total Applications</p>
                      <h3>{applications.length}</h3>
                    </div>
                    <div className="application-summary-card">
                      <p>Pending</p>
                      <h3>{pendingApplications}</h3>
                    </div>

                    <div className="application-summary-card">
                      <p>Shortlisted</p>
                      <h3>{shortlistedApplications}</h3>
                    </div>

                    <div className="application-summary-card">
                      <p>Rejected</p>
                      <h3>{rejectedApplications}</h3>
                    </div>

                  </div>
                </div>

                <a href="#">View All</a>
              </div>
              <div className="application-toolbar">
                <div className="application-search">
                  <input
                    type="text"
                    placeholder="Search applications by project name..."
                    value={applicationSearch}
                    onChange={(e) => setApplicationSearch(e.target.value)}
                  />
                  <button
                    onClick={() => setApplicationSearch('')}
                  >
                    Clear
                  </button>
                </div>
                <div className="application-filters">
                  <select
                    value={applicationFilter}
                    onChange={(e) => setApplicationFilter(e.target.value)}
                  >
                    <option value="All">All Applications</option>
                    <option value="Pending">Pending</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>
              <div className="activity-table">

                <div className="table-header">
                  <span>Project Name</span>
                  <span>View Details / Withdraw</span>
                  <span>Company</span>
                  <span>Applied Date</span>
                  <span>Status</span>
                </div>

                {filteredApplications.length === 0 ? (
                  <div className="empty-applications">
                    <h3>No applications found</h3>
                    <p>
                      {applications.length === 0
                        ? 'You have not applied for any projects yet.'
                        : 'Try changing your search term or status filter.'}
                    </p>
                  </div>
                ) : (
                  filteredApplications.map((application) => (
                    <div className="table-row" key={application.id}>
                      <span>{application.title}</span>
                      <div className="application-actions">
                        <button
                          className="view-application-btn"
                          onClick={() => setSelectedApplication(application)}
                        >
                          View Details
                        </button>

                        {application.status === 'Pending' && (
                          <button
                            className="delete-application-btn"
                            onClick={async () => {
                              const confirmDelete = window.confirm(
                                `Withdraw your application for ${application.title}?`
                              );

                              if (!confirmDelete) return;

                              try {
                                const token = localStorage.getItem('token');

                                const response = await fetch(
                                  `http://localhost:5000/api/applications/${application.id}`,
                                  {
                                    method: 'DELETE',
                                    headers: {
                                      Authorization: `Bearer ${token}`
                                    }
                                  }
                                );

                                const data = await response.json();

                                if (!response.ok) {
                                  throw new Error(data.message || 'Withdrawal failed');
                                }

                                setApplications(prev =>
                                  prev.filter(item => item.id !== application.id)
                                );

                                setSelectedApplication(null);
                                alert('Application withdrawn successfully!');
                              } catch (error) {
                                alert(error.message);
                              }
                            }}
                          >
                            Withdraw
                          </button>
                        )}
                      </div>
                      <span>{application.company || 'Industry Partner'}</span>
                      <span>{application.appliedDate}</span>
                      <span className={`status-select ${application.status.toLowerCase()}`}>
                        {application.status}
                      </span>
                    </div>
                  ))
                )}

              </div>
              {selectedApplication && (
                <div className="project-details">

                  <h2>{selectedApplication.title}</h2>

                  <h4>Project Description</h4>
                  <p>
                    {selectedApplication.description ||
                      'No description available.'}
                  </p>

                  <h4>Required Skills</h4>

                  <div className="project-skills">
                    {selectedApplication.skills?.map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>

                  <h4>Application Date</h4>
                  <p>{selectedApplication.appliedDate}</p>

                  <h4>Application Status</h4>
                  <p>{selectedApplication.status}</p>

                  <button onClick={() => setSelectedApplication(null)}>
                    Close Details
                  </button>

                </div>
              )}

            </section>
            <ExploreProjects
              onApply={handleApply}
              applications={applications}
            />

          </main>

        </div>
      )}
    </>
  );
}

export default App;