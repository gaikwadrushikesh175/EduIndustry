
import { useState } from 'react';

function Register({ onNavigate }) {
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const [loading, setLoading] = useState(false);

    function handleChange(e) {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();

        if (!formData.fullName.trim()) {
            alert('Please enter your full name.');
            return;
        }

        if (!formData.email.trim()) {
            alert('Please enter your email address.');
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(formData.email)) {
            alert('Please enter a valid email address.');
            return;
        }

        if (!formData.password) {
            alert('Please enter a password.');
            return;
        }

        if (formData.password.length < 8) {
            alert('Password must contain at least 8 characters.');
            return;
        }

        if (!formData.confirmPassword) {
            alert('Please confirm your password.');
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            alert('Passwords do not match.');
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(
                'http://localhost:5000/api/auth/register/student',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        fullName: formData.fullName.trim(),
                        email: formData.email.trim().toLowerCase(),
                        password: formData.password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Registration failed.');
            }

            alert('Registration successful! Please login.');

            onNavigate('login');

        } catch (error) {
            alert(error.message || 'Unable to connect to server.');
        } finally {
            setLoading(false);
        }
    }


return (
    <div className="register-container auth-layout">

        <div className="auth-branding">
            <div className="auth-logo">
                <span className="auth-logo-icon">E</span>
                <span>EduIndustry</span>
            </div>

            <div className="auth-branding-content">
                <span className="auth-tagline">STUDENT PROJECT PLATFORM</span>

                <h1>
                    Start Building Your
                    <span> Future Today.</span>
                </h1>

                <p>
                    Create your student account and explore opportunities
                    to gain practical experience through industry projects.
                </p>

                <div className="auth-features">
                    <div>✓ Create your professional profile</div>
                    <div>✓ Discover industry opportunities</div>
                    <div>✓ Develop job-ready skills</div>
                </div>
            </div>

            <p className="auth-footer">
                Learn. Build. Grow. Your career starts here.
            </p>
        </div>

        <div className="register-card">
            <h1>Create Account</h1>
            <p>Register to access your student dashboard.</p>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Full Name</label>
                    <input
                        type="text"
                        name="fullName"
                        placeholder="Enter your full name"
                        value={formData.fullName}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Email Address</label>
                    <input
                        type="email"
                        name="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Password</label>
                    <input
                        type="password"
                        name="password"
                        placeholder="Create a password"
                        value={formData.password}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Confirm Password</label>
                    <input
                        type="password"
                        name="confirmPassword"
                        placeholder="Confirm your password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                    />
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? 'Registering...' : 'Register'}
                </button>
            </form>

            <p
                className="login-link"
                onClick={() => onNavigate('login')}
            >
                Already have an account? Login
            </p>
        </div>

    </div>
);

}

export default Register;
