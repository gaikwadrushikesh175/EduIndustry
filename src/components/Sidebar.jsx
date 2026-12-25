
import { useState } from 'react';

function Sidebar({ onLogout }) {
    const [activePage, setActivePage] = useState('dashboard');

    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: '▦', link: '#dashboard' },
        { id: 'profile', label: 'My Profile', icon: '👤', link: '#profile' },
        { id: 'explore', label: 'Explore Projects', icon: '⌕', link: '#explore' },
        { id: 'recommended', label: 'Recommended Projects', icon: '✧', link: '#recommended' },
        { id: 'applications', label: 'My Applications', icon: '▤', link: '#applications' }
    ];

    return (
        <aside className="sidebar">

            <div className="sidebar-logo">
                <div className="sidebar-brand">
                    <span className="sidebar-brand-icon">E</span>
                    <h2>EduIndustry</h2>
                </div>
                <p>STUDENT PORTAL</p>
            </div>

            <div className="sidebar-section-label">
                MAIN MENU
            </div>

            <nav className="sidebar-menu">
                {menuItems.map((item) => (
                    <a
                        key={item.id}
                        href={item.link}
                        className={`menu-item ${activePage === item.id ? 'active' : ''}`}
                        onClick={() => setActivePage(item.id)}
                    >
                        <span className="menu-icon">{item.icon}</span>
                        <span>{item.label}</span>
                    </a>
                ))}
            </nav>

            <div className="sidebar-footer">
                <button
                    className="sidebar-logout"
                    onClick={onLogout}
                >
                    <span className="menu-icon">↪</span>
                    Logout
                </button>
            </div>

        </aside>
    );
}

export default Sidebar;
