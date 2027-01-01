
const splitList = (value) => {
  if (Array.isArray(value)) {
    return value.map((x) => String(x).trim()).filter(Boolean);
  }

  return String(value || "")
    .split(/[,;\n]/)
    .map((x) => x.trim())
    .filter(Boolean);
};

// Convert student skills into objects using actual proficiency levels.
// Existing skills without a recorded level are marked as unverified (level: null).
const studentSkillObjects = (skills, skillLevels = []) => {
  const names = splitList(skills);

  return names.map((name) => {
    const savedLevel = skillLevels.find(
      (item) =>
        item.name?.trim().toLowerCase() === name.toLowerCase()
    );

    return {
      name,
      level: savedLevel ? savedLevel.level : null
    };
  });
};

const projectForAdmin = (p) => ({
  id: p._id,
  _id: p._id,
  name: p.title,
  title: p.title,
  company: p.company?.companyName || "Not assigned",
  skills: p.skills,
  duration: p.duration,
  difficulty: p.difficulty?.level || "Intermediate",
  status: p.status,
  category: p.category || p.projectType,
  tags: p.tags || []
});

module.exports = { splitList, studentSkillObjects, projectForAdmin };
