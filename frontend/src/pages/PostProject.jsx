
import { useState } from "react";
import { Link } from "react-router-dom";

const initialProject = {
  title: "",
  description: "",
  skills: "",
  duration: "",
  projectType: "",
  students: "",
  deadline: ""
};

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function PostProject() {
  const [project, setProject] = useState(initialProject);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setProject((previous) => ({
      ...previous,
      [name]: value
    }));

    setMessage("");
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const cleanedProject = {
      title: project.title.trim(),
      description: project.description.trim(),
      skills: project.skills.trim(),
      duration: project.duration,
      projectType: project.projectType,
      students: project.students,
      deadline: project.deadline
    };

    // Validate required fields
    if (
      !cleanedProject.title ||
      !cleanedProject.description ||
      !cleanedProject.skills ||
      !cleanedProject.duration ||
      !cleanedProject.projectType ||
      !cleanedProject.students ||
      !cleanedProject.deadline
    ) {
      setError("Please complete all required fields.");
      setMessage("");
      return;
    }

    // Validate student count
    const studentCount = Number(cleanedProject.students);

    if (
      !Number.isInteger(studentCount) ||
      studentCount < 1 ||
      studentCount > 100
    ) {
      setError("Students required must be between 1 and 100.");
      setMessage("");
      return;
    }

    // Validate deadline
    if (cleanedProject.deadline < getTodayDate()) {
      setError("Application deadline cannot be in the past.");
      setMessage("");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const token = localStorage.getItem("token");

      const newProjectData = {
        ...cleanedProject,
        students: studentCount,
        status: "Active"
      };

      let newProject;

      if (token) {
        // Save project through backend
        const response = await fetch(
          "http://localhost:5000/api/projects",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(newProjectData)
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to post project");
        }

        newProject = data.project || data;

        if (!newProject._id && !newProject.id) {
          throw new Error(
            "Project was submitted, but the server did not return a project ID."
          );
        }
      } else {
        // Prototype mode: save project in localStorage
        const savedProjects = localStorage.getItem("projects");

        const existingProjects = savedProjects
          ? JSON.parse(savedProjects)
          : [];

        if (!Array.isArray(existingProjects)) {
          throw new Error("Invalid projects data.");
        }

        let projectId = Date.now();

        while (
          existingProjects.some(
            (existingProject) =>
              String(existingProject.id) === String(projectId)
          )
        ) {
          projectId++;
        }

        newProject = {
          ...newProjectData,
          students: String(studentCount),
          id: projectId,
          createdAt: new Date().toISOString()
        };

        existingProjects.push(newProject);
      }

      // Keep local project data updated in both modes
      const savedProjects = localStorage.getItem("projects");
      const existingProjects = savedProjects
        ? JSON.parse(savedProjects)
        : [];

      const validProjects = Array.isArray(existingProjects)
        ? existingProjects
        : [];

      const projectId = newProject._id || newProject.id;

      const alreadyExists = validProjects.some(
        (item) =>
          String(item._id || item.id) === String(projectId)
      );

      if (!alreadyExists) {
        validProjects.push(newProject);
      }

      localStorage.setItem(
        "projects",
        JSON.stringify(validProjects)
      );

      setProject({ ...initialProject });

      setMessage(
        token
          ? "Your project has been posted successfully!"
          : "Your project has been saved successfully!"
      );

      setError("");
    } catch (err) {
      console.error("Unable to post project:", err);
      setError(err.message || "Unable to post project. Please try again.");
      setMessage("");
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("loggedInUser");
  }

  return (
    <div className="dashboard post-project-page">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>Company Portal</h2>

        <nav>
          <Link to="/company-dashboard">Dashboard</Link>
          <Link to="/company-profile">Company Profile</Link>

          <Link to="/post-project" className="active-link">
            Post Project
          </Link>

          <Link to="/manage-projects">My Projects</Link>
          <Link to="/applications">Applications</Link>
        </nav>

        <Link to="/" className="logout" onClick={handleLogout}>
          Logout
        </Link>
      </aside>

      {/* Main Content */}
      <main className="dashboard-content post-project-content">

        <header className="dashboard-header post-project-header">
          <div>
            <span className="post-project-eyebrow">
              PROJECT MANAGEMENT
            </span>

            <h1>Post a New Project</h1>

            <p>
              Share an industry project and connect with talented students
              who have the skills to bring your ideas to life.
            </p>
          </div>
        </header>

        {/* Project Form */}
        <section className="profile-container post-project-container">

          <div className="post-project-form-heading">
            <div className="post-project-heading-icon">
              <span>＋</span>
            </div>

            <div>
              <h2>Project Details</h2>

              <p>
                Provide the information students need before applying.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="post-project-form"
          >

            {/* Project Title */}
            <div className="post-project-field">
              <label htmlFor="project-title">
                Project Title <span>*</span>
              </label>

              <input
                id="project-title"
                type="text"
                name="title"
                placeholder="e.g. Student Management System"
                value={project.title}
                onChange={handleChange}
                required
              />
            </div>

            {/* Project Type */}
            <div className="post-project-field">
              <label htmlFor="project-type">
                Project Type <span>*</span>
              </label>

              <select
                id="project-type"
                name="projectType"
                value={project.projectType}
                onChange={handleChange}
                required
              >
                <option value="">Select project type</option>
                <option>Internship</option>
                <option>Academic Project</option>
                <option>Live Industry Project</option>
                <option>Research Project</option>
              </select>
            </div>

            {/* Description */}
            <div className="post-project-field post-project-full-width">
              <label htmlFor="project-description">
                Project Description <span>*</span>
              </label>

              <textarea
                id="project-description"
                name="description"
                rows="5"
                placeholder="Explain your project objectives, expected work and outcomes..."
                value={project.description}
                onChange={handleChange}
                required
              />

              <small>
                Include enough detail to help students understand the project.
              </small>
            </div>

            {/* Skills */}
            <div className="post-project-field post-project-full-width">
              <label htmlFor="project-skills">
                Required Skills <span>*</span>
              </label>

              <input
                id="project-skills"
                type="text"
                name="skills"
                placeholder="e.g. React, Node.js, MongoDB, Python"
                value={project.skills}
                onChange={handleChange}
                required
              />

              <small>
                Separate multiple skills using commas. These skills are used
                by the AI recommendation engine.
              </small>
            </div>

            {/* Duration */}
            <div className="post-project-field">
              <label htmlFor="project-duration">
                Project Duration <span>*</span>
              </label>

              <select
                id="project-duration"
                name="duration"
                value={project.duration}
                onChange={handleChange}
                required
              >
                <option value="">Select duration</option>
                <option>1 Month</option>
                <option>2 Months</option>
                <option>3 Months</option>
                <option>6 Months</option>
                <option>More than 6 Months</option>
              </select>
            </div>

            {/* Students */}
            <div className="post-project-field">
              <label htmlFor="project-students">
                Students Required <span>*</span>
              </label>

              <input
                id="project-students"
                type="number"
                name="students"
                min="1"
                max="100"
                step="1"
                placeholder="e.g. 3"
                value={project.students}
                onChange={handleChange}
                required
              />
            </div>

            {/* Deadline */}
            <div className="post-project-field">
              <label htmlFor="project-deadline">
                Application Deadline <span>*</span>
              </label>

              <input
                id="project-deadline"
                type="date"
                name="deadline"
                min={getTodayDate()}
                value={project.deadline}
                onChange={handleChange}
                required
              />
            </div>

            {/* Submission */}
            <div className="post-project-submit-area">

              <div className="post-project-feedback">

                {message && (
                  <p className="post-project-success" role="status">
                    ✓ {message}
                  </p>
                )}

                {error && (
                  <p className="post-project-error" role="alert">
                    {error}
                  </p>
                )}

              </div>

              <button
                type="submit"
                className="post-project-button"
                disabled={loading}
              >
                {loading ? "Posting..." : "Post Project"}
                {!loading && <span>→</span>}
              </button>

            </div>

          </form>

        </section>

      </main>
    </div>
  );
}

export default PostProject;
