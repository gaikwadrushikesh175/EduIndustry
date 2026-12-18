import { useState } from 'react';
function Login({ onNavigate }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    function handleLogin(e) {
        e.preventDefault();

        if (!email.trim()) {
            alert('Please enter your email address.');
            return;
        }

        if (!password) {
            alert('Please enter your password.');
            return;
        }

        const existingUsers = JSON.parse(
            localStorage.getItem('registeredUsers') || '[]'
        );

        const user = existingUsers.find(
            user =>
                user.email.toLowerCase() === email.trim().toLowerCase() &&
                user.password === password
        );

        if (!user) {
            alert('Invalid email or password.');
            return;
        }

        localStorage.setItem('loggedInUser', JSON.stringify(user));

        alert('Login successful!');

        onNavigate('dashboard');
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

                    <button type="submit">
                        Login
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
