
import { Link } from "react-router-dom";

function CompanyRegister() {
  return (
    <div className="login-container">

      <h1>Industry–Student Project Platform</h1>
      <h2>Company Registration</h2>

      <form>

        <label>Company Name</label>
        <input
          type="text"
          placeholder="Enter company name"
          required
        />

        <label>Company Email</label>
        <input
          type="email"
          placeholder="Enter company email"
          required
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Create password"
          required
        />

        <label>Confirm Password</label>
        <input
          type="password"
          placeholder="Confirm password"
          required
        />

        <label>Industry Type</label>
        <select required>
          <option value="">Select Industry</option>
          <option>Information Technology</option>
          <option>Education</option>
          <option>Healthcare</option>
          <option>Finance</option>
          <option>Manufacturing</option>
          <option>Other</option>
        </select>

        <label>Company Website</label>
        <input
          type="url"
          placeholder="Enter company website"
        />

        <label>Company Description</label>
        <textarea
          placeholder="Describe your company"
          rows="3"
        />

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
