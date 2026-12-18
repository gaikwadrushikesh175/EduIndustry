import { useState } from 'react';

function Sidebar({ onLogout }) {
    const [activePage, setActivePage] = useState('dashboard');

    return (
        <aside className="sidebar">

            <div className="sidebar-logo">
                <h2>EduIndustry</h2>
                <p>Student Portal</p>
            </div>

            <nav className="sidebar-menu">

                <a
                    href="#dashboard"
                    className={`menu-item ${activePage === 'dashboard' ? 'active' : ''}`}
                    onClick={() => setActivePage('dashboard')}
                >
                    Dashboard
                </a>

                <a
                    href="#profile"
                    className={`menu-item ${activePage === 'profile' ? 'active' : ''}`}
                    onClick={() => setActivePage('profile')}
                >
                    My Profile
                </a>

                <a
                    href="#explore"
                    className={`menu-item ${activePage === 'explore' ? 'active' : ''}`}
                    onClick={() => setActivePage('explore')}
                >
                    Explore Projects
                </a>

                <a
                    href="#recommended"
                    className={`menu-item ${activePage === 'recommended' ? 'active' : ''}`}
                    onClick={() => setActivePage('recommended')}
                >
                    Recommended Projects
                </a>

                <a
                    href="#applications"
                    className={`menu-item ${activePage === 'applications' ? 'active' : ''}`}
                    onClick={() => setActivePage('applications')}
                >
                    My Applications
                </a>

            </nav>

            <div className="sidebar-footer">
                <a
                    href="#"
                    className="menu-item"
                    onClick={(e) => {
                        e.preventDefault();
                        onLogout();
                    }}
                >
                    Logout
                </a>
            </div>

        </aside>
    );
}

export default Sidebar;