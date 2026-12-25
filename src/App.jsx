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
  const [totalProjects, setTotalProjects] = useState(3);

  const [applications, setApplications] = useState(() => {
    const savedApplications = localStorage.getItem('studentApplications');

    return savedApplications
      ? JSON.parse(savedApplications)
      : [];
  });
  useEffect(() => {
    localStorage.setItem(
      'studentApplications',
      JSON.stringify(applications)
    );
  }, [applications]);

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

  function handleApply(project) {
    const alreadyApplied = applications.some(
      item => item.id === project.id
    );

    if (alreadyApplied) {
      alert('You have already applied for this project!');
      return;
    }

    setApplications(prev => [
      ...prev,
      {
        ...project,
        id: project.id || Date.now(),
        status: 'Pending',
        appliedDate: new Date().toLocaleDateString()
      }
    ]);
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

              <div className="student-info">
                <div className="student-avatar">
                  {loggedInUser?.fullName?.charAt(0).toUpperCase() || 'S'}
                </div>
                <span>{loggedInUser?.fullName || 'Student'}</span>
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
                  <h2>Recommended Projects</h2>
                  <p>Projects selected based on your skills and interests.</p>
                </div>

                <a href="#explore">View All</a>
              </div>

              <div className="projects-container">

                <div className="project-card">
                  <span className="project-category">Web Development</span>
                  <h3>Student Management System</h3>
                  <p>Build a platform to manage student records, attendance and academic performance.</p>
                  <div className="project-skills">
                    <span>React</span>
                    <span>JavaScript</span>
                    <span>SQL</span>
                  </div>
                  <button
                    onClick={() => setSelectedRecommendedProject({
                      category: 'Web Development',
                      title: 'Student Management System',
                      description: 'Build a platform to manage student records, attendance and academic performance.',
                      skills: ['React', 'JavaScript', 'SQL']
                    })}
                  >
                    View Details
                  </button>

                </div>

                <div className="project-card">
                  <span className="project-category">Data Analytics</span>
                  <h3>Sales Analysis Dashboard</h3>
                  <p>Analyze business sales data and create meaningful visual reports.</p>
                  <div className="project-skills">
                    <span>Python</span>
                    <span>Power BI</span>
                    <span>Excel</span>
                  </div>
                  <button
                    onClick={() => setSelectedRecommendedProject({
                      category: 'Data Analytics',
                      title: 'Sales Analysis Dashboard',
                      description: 'Analyze business sales data and create meaningful visual reports.',
                      skills: ['Python', 'Power BI', 'Excel']
                    })}
                  >
                    View Details
                  </button>
                </div>

              </div>
              {selectedRecommendedProject && (
                <div className="project-details">
                  <h2>{selectedRecommendedProject.title}</h2>

                  <h4>Category</h4>
                  <p>{selectedRecommendedProject.category}</p>

                  <h4>Project Description</h4>
                  <p>{selectedRecommendedProject.description}</p>

                  <h4>Required Skills</h4>
                  <div className="project-skills">
                    {selectedRecommendedProject.skills.map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      handleApply({
                        ...selectedRecommendedProject,
                        id: selectedRecommendedProject.title
                      });
                    }}
                  >
                    Apply for Project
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

                        <button
                          className="delete-application-btn"
                          onClick={() => {
                            const confirmDelete = window.confirm(
                              `Are you sure you want to withdraw your application for ${application.title}?`
                            );

                            if (confirmDelete) {
                              setApplications(prev =>
                                prev.filter(item => item.id !== application.id)
                              );

                              setSelectedApplication(null);
                            }
                          }}
                        >
                          Withdraw
                        </button>
                      </div>
                      <span>Industry Partner</span>
                      <span>{application.appliedDate}</span>
                      <select
                        className={`status-select ${application.status.toLowerCase()}`}
                        value={application.status}
                        onChange={(e) => {
                          const newStatus = e.target.value;

                          const updatedApplications = applications.map((item) =>
                            item.id === application.id
                              ? { ...item, status: newStatus }
                              : item
                          );

                          setApplications(updatedApplications);
                        }}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Shortlisted">Shortlisted</option>
                        <option value="Rejected">Rejected</option>
                      </select>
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