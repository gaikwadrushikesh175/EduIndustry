import { useEffect, useState } from 'react';

function Profile({ loggedInUser }) {
    const profileKey = loggedInUser?.email?.toLowerCase() || 'guest';
    const [isEditing, setIsEditing] = useState(false);
    const [isEditingSkills, setIsEditingSkills] = useState(false);

    const [name, setName] = useState(() => {
        return localStorage.getItem(`studentName_${profileKey}`) ||
            loggedInUser?.fullName ||
            'Student Name';
    });

    const [email, setEmail] = useState(() => {
        return localStorage.getItem(`studentEmail_${profileKey}`) ||
            loggedInUser?.email ||
            '';
    });
    const [branch, setBranch] = useState(() => {
        return localStorage.getItem('studentBranch') || 'Computer Engineering';
    });
    const [skills, setSkills] = useState(() => {
        const savedSkills = localStorage.getItem('studentSkills');

        return savedSkills
            ? JSON.parse(savedSkills)
            : ['C++', 'Python', 'React', 'SQL', 'JavaScript'];
    });

    const [interests, setInterests] = useState(() => {
        const savedInterests = localStorage.getItem('studentInterests');

        return savedInterests
            ? JSON.parse(savedInterests)
            : ['Data Analytics', 'Artificial Intelligence', 'Web Development'];
    });

    const [newSkill, setNewSkill] = useState('');
    const [newInterest, setNewInterest] = useState('');

    useEffect(() => {
        localStorage.setItem(`studentName_${profileKey}`, name);
    }, [name, profileKey]);
    useEffect(() => {
        localStorage.setItem(`studentEmail_${profileKey}`, email);
    }, [email, profileKey]);
    useEffect(() => {
        localStorage.setItem('studentBranch', branch);
    }, [branch]);
    useEffect(() => {
        localStorage.setItem(
            'studentSkills',
            JSON.stringify(skills)
        );
    }, [skills]);
    useEffect(() => {
        localStorage.setItem(
            'studentInterests',
            JSON.stringify(interests)
        );
    }, [interests]);

    function addSkill() {
        const value = newSkill.trim();

        if (value && !skills.some(
            skill => skill.toLowerCase() === value.toLowerCase()
        )) {
            setSkills([...skills, value]);
            setNewSkill('');
        }
    }

    function addInterest() {
        const value = newInterest.trim();

        if (value && !interests.some(
            interest => interest.toLowerCase() === value.toLowerCase()
        )) {
            setInterests([...interests, value]);
            setNewInterest('');
        }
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
                    {name.charAt(0).toUpperCase()}
                </div>

                <div className="profile-details">

                    {isEditing ? (
                        <>
                            <input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your name"
                            />

                            <input
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                            />

                            <input
                                value={branch}
                                onChange={(e) => setBranch(e.target.value)}
                                placeholder="Enter your branch"
                            />
                        </>
                    ) : (
                        <>
                            <h3>{name}</h3>
                            <p>{email}</p>
                            <span>{branch} Student</span>
                        </>
                    )}

                </div>

                <button onClick={() => setIsEditing(!isEditing)}>
                    {isEditing ? 'Save Profile' : 'Edit Profile'}
                </button>

            </div>

            <div className="skills-section">

                <div className="skills-heading">
                    <h3>My Skills</h3>

                    <button onClick={() => setIsEditingSkills(!isEditingSkills)}>
                        {isEditingSkills ? 'Done' : 'Edit Skills'}
                    </button>
                </div>

                <div className="skills-list">
                    {skills.map((skill, index) => (
                        <span key={index}>
                            {skill}

                            {isEditingSkills && (
                                <button
                                    onClick={() => setSkills(
                                        skills.filter((_, i) => i !== index)
                                    )}
                                >
                                    ×
                                </button>
                            )}
                        </span>
                    ))}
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

                <h3>My Interests</h3>

                <div className="skills-list">
                    {interests.map((interest, index) => (
                        <span key={index}>
                            {interest}

                            {isEditingSkills && (
                                <button
                                    onClick={() => setInterests(
                                        interests.filter((_, i) => i !== index)
                                    )}
                                >
                                    ×
                                </button>
                            )}
                        </span>
                    ))}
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

        </section>
    );
}

export default Profile;
