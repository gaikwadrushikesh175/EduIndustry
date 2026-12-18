
import { useState } from "react";
import { Link } from "react-router-dom";

function PostProject() {

  const [project, setProject] = useState({
    title: "",
    description: "",
    skills: "",
    duration: "",
    projectType: "",
    students: "",
    deadline: ""
  });

  function handleChange(event) {
    const { name, value } = event.target;

    setProject({
      ...project,
      [name]: value
    });
  }

 function handleSubmit(event) {
  event.preventDefault();

  const existingProjects =
    JSON.parse(localStorage.getItem("projects")) || [];

  const newProject = {
    ...project,
    id: Date.now(),
    status: "Active"
  };

  existingProjects.push(newProject);

  localStorage.setItem(
    "projects",
    JSON.stringify(existingProjects)
  );

  alert("Project posted successfully!");

  console.log("Project Details:", newProject);
}

  return (
    <div className="dashboard">

      <aside className="sidebar">
        <h2>Company Portal</h2>

        <nav>
          <Link to="/company-dashboard">Dashboard</Link>
          <Link to="/company-profile">Company Profile</Link>
          <Link to="/post-project">Post Project</Link>
          <Link to="/manage-projects">My Projects</Link>
          <Link to="/applications">Applications</Link>
        </nav>

        <Link to="/" className="logout">Logout</Link>
      </aside>

      <main className="dashboard-content">

        <header className="dashboard-header">
          <div>
            <h1>Post a New Project</h1>
            <p>Share an industry project with talented students.</p>
          </div>
        </header>

        <div className="profile-container post-project-container">

          <form onSubmit={handleSubmit} className="post-project-form">

            <label>Project Title</label>
            <input
              type="text"
              name="title"
              placeholder="Enter project title"
              value={project.title}
              onChange={handleChange}
              required
            />

            <label>Project Description</label>
            <textarea
  className="full-width-field"
  name="description"
  rows="4"
  placeholder="Describe your project and its objectives"
  value={project.description}
  onChange={handleChange}
  required
/>

            <label>Required Skills</label>
            <input
              type="text"
              name="skills"
              placeholder="Example: React, Node.js, MongoDB"
              value={project.skills}
              onChange={handleChange}
              required
            />

            <label>Project Duration</label>
            <select
              name="duration"
              value={project.duration}
              onChange={handleChange}
              required
            >
              <option value="">Select Duration</option>
              <option>1 Month</option>
              <option>2 Months</option>
              <option>3 Months</option>
              <option>6 Months</option>
              <option>More than 6 Months</option>
            </select>

            <label>Project Type</label>
            <select
              name="projectType"
              value={project.projectType}
              onChange={handleChange}
              required
            >
              <option value="">Select Project Type</option>
              <option>Internship</option>
              <option>Academic Project</option>
              <option>Live Industry Project</option>
              <option>Research Project</option>
            </select>

            <label>Number of Students Required</label>
            <input
              type="number"
              name="students"
              min="1"
              placeholder="Enter number of students"
              value={project.students}
              onChange={handleChange}
              required
            />

            <label>Application Deadline</label>
            <input
              type="date"
              name="deadline"
              value={project.deadline}
              onChange={handleChange}
              required
            />

<button type="submit" className="post-project-button">
  Post Project
</button>

          </form>

        </div>

      </main>
    </div>
  );
}

export default PostProject;
