const router=require("express").Router();
const {authenticate,authorize}=require("../middleware/auth");
const Project=require("../models/Project");
const Student=require("../models/Student");
const {splitList}=require("../utils/format");
const {getAiServices}=require("../services/aiBridge");
async function getProject(req,res){
  const p=await Project.findOne({_id:req.params.projectId,company:req.companyId});
  if(!p)res.status(404).json({message:"Project not found"});
  return p;
}
function asAiProject(p){
  const skills=splitList(p.skills);
  return {id:String(p._id),title:p.title,category:p.category||p.projectType,tags:p.tags||[],durationWeeks:parseInt(p.duration,10)||8,requiredSkills:skills.map(name=>({name,weight:3,requiredLevel:2}))};
}

function asAiStudent(s) {
  const savedLevels = s.skillLevels || [];

  const skills = splitList(s.skills).map((name) => {
    const saved = savedLevels.find(
      (item) =>
        item.name?.trim().toLowerCase() === name.toLowerCase()
    );

    return {
      name,
      level: saved ? saved.level : 0
    };
  });

  return {
    id: String(s._id),
    name: s.name,
    skills,
    interests: splitList(s.interests),
    availableDurationWeeks: s.availableDurationWeeks || 8
  };
}

// Student-side AI project recommendations
router.get("/projects/student", authenticate, authorize("student"), async (req, res, next) => {
  try {
    const student = await Student.findById(req.studentId);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const projects = await Project.find({ status: "Active" })
      .populate("company", "companyName");

    const { generateRecommendations } = getAiServices();

    const ranked = generateRecommendations(
      asAiStudent(student),
      projects.map(asAiProject)
    );

    const projectMap = new Map(
      projects.map(project => [String(project._id), project])
    );

    const result = ranked.map(rec => {
      const project = projectMap.get(String(rec.id));

      return {
        _id: project._id,
        title: project.title,
        description: project.description,
        category: project.category || project.projectType,
        skills: splitList(project.skills),
        duration: project.duration,
        company: project.company?.companyName || "Industry Partner",
        matchPercentage: rec.matchPercentage,
        finalScore: rec.finalScore,
        matchedSkills: rec.matchedSkills,
        missingSkills: rec.missingSkills,
        difficulty: rec.difficulty,
        learningRoadmap: rec.learningRoadmap,
        explanation: rec.explanation
      };
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
});
router.get("/students/:projectId",authenticate,authorize("company"),async(req,res,next)=>{
  try{
    const p=await getProject(req,res);if(!p)return;
    const students=await Student.find({});const {generateRecommendations}=getAiServices();
    const ranked=students.map(s=>({student:s,rec:generateRecommendations(asAiStudent(s),[asAiProject(p)])[0]}))
      .sort((a,b)=>b.rec.finalScore-a.rec.finalScore)
      .map(({student,rec})=>({_id:student._id,name:student.name,email:student.email,college:student.college,skills:splitList(student.skills),matchPercentage:Math.round(rec.finalScore),finalScore:rec.finalScore,matchedSkills:rec.matchedSkills,missingSkills:rec.missingSkills,explanation:rec.explanation}));
    res.json(ranked);
  }catch(e){next(e);}
});
router.get("/teams/:projectId", authenticate, authorize("company"), async (req, res, next) => {
  try {
    const p = await getProject(req, res);
    if (!p) return;

    const students = (await Student.find({})).map(asAiStudent);
    const aiProject = asAiProject(p);

    const { generateTeam } = getAiServices();

    const result = generateTeam(
      aiProject,
      students,
      Math.max(1, Math.min(Number(p.students) || 3, 10))
    );

    res.json({
      teams: [{
        teamName: "AI Recommended Team",
        teamKey: result.teamKey,
        members: result.team,
        skillCoverage: result.coveragePercentage,
        proficiencyScore: result.proficiencyScore,
        teamEfficiency: result.teamEfficiency,
        compatibilityScore: result.compatibilityScore,
        coveredSkills: result.coveredSkills,
        missingSkills: result.missingSkills,
        totalMembers: result.team.length
      }]
    });
  } catch (e) {
    next(e);
  }
});
module.exports=router;
