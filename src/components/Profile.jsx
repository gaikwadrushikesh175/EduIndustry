
import { useEffect, useState } from 'react';

const API_URL = 'http://localhost:5000/api';

function Profile({ loggedInUser }) {
    const [profile, setProfile] = useState({
        name: loggedInUser?.fullName || '',
        email: loggedInUser?.email || '',
        branch: '',
        skills: [],
        interests: []
    });

    const [isEditing, setIsEditing] = useState(false);
    const [isEditingSkills, setIsEditingSkills] = useState(false);
    const [newSkill, setNewSkill] = useState('');
    const [newInterest, setNewInterest] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const token = localStorage.getItem('token');

    // Load actual student profile from MongoDB
    useEffect(() => {
        async function loadProfile() {
            try {
                const response = await fetch(`${API_URL}/students/me`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Unable to load profile');
                }

                setProfile({
                    name: data.name || '',
                    email: data.email || loggedInUser?.email || '',
                    branch: data.branch || '',
                    skills: data.skills
                        ? data.skills.split(',').map(s => s.trim()).filter(Boolean)
                        : [],
                    interests: data.interests
                        ? data.interests.split(',').map(s => s.trim()).filter(Boolean)
                        : []
                });

            } catch (error) {
                alert(error.message);
            } finally {
                setLoading(false);
            }
        }

        if (token) {
            loadProfile();
        } else {
            setLoading(false);
        }
    }, [token, loggedInUser?.email]);

    // Save profile details
    async function saveProfile() {
        try {
            setSaving(true);

            const response = await fetch(`${API_URL}/students/me`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: profile.name,
                    branch: profile.branch
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Profile update failed');
            }

            setProfile(prev => ({
                ...prev,
                name: data.name || prev.name,
                branch: data.branch || ''
            }));

            setIsEditing(false);
            alert('Profile updated successfully!');

        } catch (error) {
            alert(error.message);
        } finally {
            setSaving(false);
        }
    }

    // Save skills and interests
    async function saveSkills() {
        try {
            setSaving(true);

            const response = await fetch(`${API_URL}/students/me`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    skills: profile.skills,
                    interests: profile.interests
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Update failed');
            }

            setProfile(prev => ({
                ...prev,
                skills: data.skills
                    ? data.skills.split(',').map(s => s.trim()).filter(Boolean)
                    : [],
                interests: data.interests
                    ? data.interests.split(',').map(s => s.trim()).filter(Boolean)
                    : []
            }));

            setIsEditingSkills(false);
            alert('Skills and interests updated successfully!');

        } catch (error) {
            alert(error.message);
        } finally {
            setSaving(false);
        }
    }

    function addSkill() {
        const value = newSkill.trim();

        if (
            value &&
            !profile.skills.some(
                skill => skill.toLowerCase() === value.toLowerCase()
            )
        ) {
            setProfile(prev => ({
                ...prev,
                skills: [...prev.skills, value]
            }));

            setNewSkill('');
        }
    }

    function addInterest() {
        const value = newInterest.trim();

        if (
            value &&
            !profile.interests.some(
                interest => interest.toLowerCase() === value.toLowerCase()
            )
        ) {
            setProfile(prev => ({
                ...prev,
                interests: [...prev.interests, value]
            }));

            setNewInterest('');
        }
    }

    if (loading) {
        return <p>Loading your profile...</p>;
    }

    return (
        <section className="profile-section" id="profile">

            <div className="section-heading">
                <div>
                    <h2>My Profile</h2>
                    <p>Manage your personal and academic information.</p>
                </div>
            </div>

            <div className="profile-card">

                <div className="profile-avatar">
                    {profile.name.charAt(0).toUpperCase() || 'S'}
                </div>

                <div className="profile-details">

                    {isEditing ? (
                        <>
                            <input
                                value={profile.name}
                                onChange={(e) =>
                                    setProfile({
                                        ...profile,
                                        name: e.target.value
                                    })
                                }
                                placeholder="Enter your name"
                            />

                            <input
                                value={profile.email}
                                readOnly
                                title="Email cannot be changed here"
                            />

                            <input
                                value={profile.branch}
                                onChange={(e) =>
                                    setProfile({
                                        ...profile,
                                        branch: e.target.value
                                    })
                                }
                                placeholder="Enter your branch"
                            />
                        </>
                    ) : (
                        <>
                            <h3>{profile.name || 'Student'}</h3>
                            <p>{profile.email}</p>
                            <span>
                                {profile.branch
                                    ? `${profile.branch} Student`
                                    : 'Add your branch'}
                            </span>
                        </>
                    )}

                </div>

                <button
                    onClick={() => {
                        if (isEditing) {
                            saveProfile();
                        } else {
                            setIsEditing(true);
                        }
                    }}
                    disabled={saving}
                >
                    {saving ? 'Saving...' : isEditing ? 'Save Profile' : 'Edit Profile'}
                </button>

            </div>

            <div className="skills-section">

                <div className="skills-heading">
                    <div>
                        <h3>Skills & Interests</h3>
                        <p>Showcase your abilities and areas of interest.</p>
                    </div>

                    <button
                        onClick={() => {
                            if (isEditingSkills) {
                                saveSkills();
                            } else {
                                setIsEditingSkills(true);
                            }
                        }}
                        disabled={saving}
                    >
                        {saving ? 'Saving...' : isEditingSkills ? 'Save Changes' : 'Edit Skills'}
                    </button>
                </div>

                <div className="skills-content-grid">

                    <div className="skill-group">
                        <h4>Technical Skills</h4>

                        <div className="skills-list">
                            {profile.skills.map((skill, index) => (
                                <span key={index}>
                                    {skill}
                                    {isEditingSkills && (
                                        <button
                                            onClick={() =>
                                                setProfile(prev => ({
                                                    ...prev,
                                                    skills: prev.skills.filter((_, i) => i !== index)
                                                }))
                                            }
                                        >
                                            ×
                                        </button>
                                    )}
                                </span>
                            ))}

                            {profile.skills.length === 0 && (
                                <p className="empty-skill-message">
                                    No skills added yet. Add your technical skills.
                                </p>
                            )}
                        </div>

                        {isEditingSkills && (
                            <div className="add-item">
                                <input
                                    value={newSkill}
                                    onChange={(e) => setNewSkill(e.target.value)}
                                    placeholder="Enter a new skill"
                                />
                                <button onClick={addSkill}>Add Skill</button>
                            </div>
                        )}
                    </div>

                    <div className="skill-group">
                        <h4>Areas of Interest</h4>

                        <div className="skills-list">
                            {profile.interests.map((interest, index) => (
                                <span key={index}>
                                    {interest}
                                    {isEditingSkills && (
                                        <button
                                            onClick={() =>
                                                setProfile(prev => ({
                                                    ...prev,
                                                    interests: prev.interests.filter((_, i) => i !== index)
                                                }))
                                            }
                                        >
                                            ×
                                        </button>
                                    )}
                                </span>
                            ))}

                            {profile.interests.length === 0 && (
                                <p className="empty-skill-message">
                                    No interests added yet. Tell us what you enjoy.
                                </p>
                            )}
                        </div>

                        {isEditingSkills && (
                            <div className="add-item">
                                <input
                                    value={newInterest}
                                    onChange={(e) => setNewInterest(e.target.value)}
                                    placeholder="Enter a new interest"
                                />
                                <button onClick={addInterest}>Add Interest</button>
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </section>
    );
}

export default Profile;
