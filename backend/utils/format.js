const splitList = (value) => {
  if (Array.isArray(value)) return value.map((x) => String(x).trim()).filter(Boolean);
  return String(value || "").split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);
};
const studentSkillObjects = (value) => splitList(value).map((name) => ({ name, level: 2 }));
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
