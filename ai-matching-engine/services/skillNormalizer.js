
const skillAliases = {
    "js": "javascript",
    "reactjs": "react",
    "node": "node.js",
    "nodejs": "node.js",
    "mongo": "mongodb",
    "ml": "machine learning"
};

function normalizeSkill(skill) {

    let normalized = skill
        .trim()
        .toLowerCase();

    return skillAliases[normalized] || normalized;
}

module.exports = normalizeSkill;
