
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function CompanyRegister() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        companyName: "",
        email: "",
        password: "",
        confirmPassword: "",
        industry: "",
        website: "",
        description: ""
    });

    const [loading, setLoading] = useState(false);

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();

        if (form.password !== form.confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                "http://localhost:5000/api/auth/register/company",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        companyName: form.companyName,
                        email: form.email,
                        password: form.password,
                        industry: form.industry,
                        website: form.website,
                        description: form.description
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Registration failed");
            }

            localStorage.setItem("token", data.token);
            localStorage.setItem("loggedInUser", JSON.stringify(data.user));

            alert("Company registered successfully!");

            navigate("/company-dashboard");

        } catch (error) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="login-container">

            <h1>Industry–Student Project Platform</h1>
            <h2>Company Registration</h2>

            <form onSubmit={handleSubmit}>

                <label>Company Name</label>
                <input
                    type="text"
                    name="companyName"
                    placeholder="Enter company name"
                    value={form.companyName}
                    onChange={handleChange}
                    required
                />

                <label>Company Email</label>
                <input
                    type="email"
                    name="email"
                    placeholder="Enter company email"
                    value={form.email}
                    onChange={handleChange}
                    required
                />

                <label>Password</label>
                <input
                    type="password"
                    name="password"
                    placeholder="Create password (minimum 8 characters)"
                    value={form.password}
                    onChange={handleChange}
                    minLength={8}
                    required
                />

                <label>Confirm Password</label>
                <input
                    type="password"
                    name="confirmPassword"
                    placeholder="Confirm password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    required
                />

                <label>Industry Type</label>
                <select
                    name="industry"
                    value={form.industry}
                    onChange={handleChange}
                    required
                >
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
                    name="website"
                    placeholder="Enter company website"
                    value={form.website}
                    onChange={handleChange}
                />

                <label>Company Description</label>
                <textarea
                    name="description"
                    placeholder="Describe your company"
                    rows="3"
                    value={form.description}
                    onChange={handleChange}
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Registering..." : "Register"}
                </button>

            </form>

            <p>
                Already have an account?{" "}
                <Link to="/">Login here</Link>
            </p>

        </div>
    );
}

export default CompanyRegister;
