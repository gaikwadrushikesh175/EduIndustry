
import { useState } from "react";
import { Link } from "react-router-dom";

const initialFormData = {
  companyName: "",
  email: "",
  password: "",
  confirmPassword: "",
  industry: "",
  website: "",
  description: ""
};

function CompanyRegister() {
  const [formData, setFormData] = useState(initialFormData);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setMessage("");
    setMessageType("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    const companyName = formData.companyName.trim();
    const email = formData.email.trim();
    const website = formData.website.trim();
    const description = formData.description.trim();

    if (!companyName || !email || !formData.industry) {
      setMessage("Please fill in all required fields.");
      setMessageType("error");
      return;
    }

    if (formData.password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      setMessageType("error");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setMessage("Passwords do not match.");
      setMessageType("error");
      return;
    }

    const companyProfile = {
      companyName,
      email,
      industry: formData.industry,
      website,
      location: "",
      description
    };

    try {
      localStorage.setItem(
        "companyProfile",
        JSON.stringify(companyProfile)
      );

      setMessage(
        "Company profile saved successfully! Account login authentication is not enabled in this prototype."
      );
      setMessageType("success");

      setFormData(initialFormData);

    } catch (error) {
      console.error("Registration error:", error);

      setMessage("Unable to save details. Please try again.");
      setMessageType("error");
    }
  }

  return (
    <div className="login-container">

      <h1>EduIndustry</h1>
      <h2>Company Registration</h2>

      <form onSubmit={handleSubmit}>

        <label htmlFor="companyName">Company Name</label>
        <input
          id="companyName"
          type="text"
          name="companyName"
          placeholder="Enter company name"
          value={formData.companyName}
          onChange={handleChange}
          required
        />

        <label htmlFor="email">Company Email</label>
        <input
          id="email"
          type="email"
          name="email"
          placeholder="Enter company email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          name="password"
          placeholder="Create password (minimum 6 characters)"
          value={formData.password}
          onChange={handleChange}
          minLength="6"
          required
        />

        <label htmlFor="confirmPassword">Confirm Password</label>
        <input
          id="confirmPassword"
          type="password"
          name="confirmPassword"
          placeholder="Confirm password"
          value={formData.confirmPassword}
          onChange={handleChange}
          required
        />

        <label htmlFor="industry">Industry Type</label>
        <select
          id="industry"
          name="industry"
          value={formData.industry}
          onChange={handleChange}
          required
        >
          <option value="">Select Industry</option>
          <option value="Information Technology">Information Technology</option>
          <option value="Education">Education</option>
          <option value="Healthcare">Healthcare</option>
          <option value="Finance">Finance</option>
          <option value="Manufacturing">Manufacturing</option>
          <option value="Other">Other</option>
        </select>

        <label htmlFor="website">Company Website</label>
        <input
          id="website"
          type="url"
          name="website"
          placeholder="https://www.example.com"
          value={formData.website}
          onChange={handleChange}
        />

        <label htmlFor="description">Company Description</label>
        <textarea
          id="description"
          name="description"
          placeholder="Describe your company"
          rows="3"
          value={formData.description}
          onChange={handleChange}
        />

        {message && (
          <p
            className={`company-profile-save-message ${messageType}`}
            role="status"
          >
            {message}
          </p>
        )}

        <button type="submit">Register</button>

      </form>

      <p>
        Already have an account?{" "}
        <Link to="/">Login here</Link>
      </p>

    </div>
  );
}

export default CompanyRegister;
