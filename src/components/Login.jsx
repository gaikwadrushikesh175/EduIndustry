
import { useState } from 'react';

function Login({ onNavigate }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleLogin(e) {
        e.preventDefault();

        if (!email.trim()) {
            alert('Please enter your email address.');
            return;
        }

        if (!password) {
            alert('Please enter your password.');
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(
                'http://localhost:5000/api/auth/login',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        email: email.trim(),
                        password: password,
                        role: 'student'
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

            // Save JWT token and logged-in user
            localStorage.setItem('token', data.token);
            localStorage.setItem(
                'loggedInUser',
                JSON.stringify(data.user)
            );

            alert('Login successful!');
            onNavigate('dashboard');

        } catch (error) {
            alert(error.message || 'Unable to connect to server.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="register-container">
            <div className="register-card">

                <h1>Welcome Back!</h1>
                <p>Login to access your student dashboard.</p>

                <form onSubmit={handleLogin}>
                    <div className="form-group">
                        <label>Email Address</label>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <button type="submit" disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <p
                    className="login-link"
                    onClick={() => onNavigate('register')}
                >
                    Don't have an account? Register
                </p>

            </div>
        </div>
    );
}

export default Login;
