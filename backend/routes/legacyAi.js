// Compatibility endpoints used by the existing admin dashboard (port 5000).
// These endpoints now calculate from MongoDB records instead of returning stale hardcoded arrays.
const router=require("express").Router();
const {authenticate,authorize}=require("../middleware/auth");
const Student=require("../models/Student");
const Company=require("../models/Company");
const Project=require("../models/Project");
const {splitList,studentSkillObjects,projectForAdmin}=require("../utils/format");
const {getAiServices}=require("../services/aiBridge");
const facultyData=require("../../ai-matching-engine/data/faculty");
const progressData=require("../../ai-matching-engine/data/projectProgress");
function toAiProject(p){return {id:String(p._id),title:p.title,category:p.category||p.projectType,tags:p.tags||[],durationWeeks:parseInt(p.duration,10)||8,requiredSkills:splitList(p.skills).map(name=>({name,weight:3,requiredLevel:2}))};}
function toAiStudent(s){return {id:String(s._id),name:s.name,skills:splitList(s.skills).map(name=>({name,level:2})),interests:splitList(s.interests),availableDurationWeeks:s.availableDurationWeeks||8};}
async function buildSnapshot(){
  const [students,companies,projects]=await Promise.all([Student.find(),Company.find().populate("user","email isActive"),Project.find().populate("company","companyName")]);
  const aiStudents=students.map(toAiStudent), aiProjects=projects.map(toAiProject);
  const {generateRecommendations,generateAdminAnalytics,generateProgressReport}=getAiServices();
  const all=aiStudents.flatMap(s=>generateRecommendations(s,aiProjects).map(rec=>({...rec,studentId:s.id,studentName:s.name})));
  const analytics=generateAdminAnalytics(aiStudents,aiProjects,facultyData,all);
  const progress=generateProgressReport(progressData);
  return {students,companies,projects,aiStudents,aiProjects,all,analytics,progress};
}
router.get("/students",authenticate,authorize("admin"),async(req,res,next)=>{
  try{const {students}=await buildSnapshot();res.json(students.map(s=>({...s.toObject(),skills:studentSkillObjects(s.skills,s.skillLevels),status:"Active"})));}catch(e){next(e);}
});
router.get("/companies",authenticate,authorize("admin"),async(req,res,next)=>{
  try{const {companies,projects}=await buildSnapshot();res.json(companies.map(c=>({...c.toObject(),name:c.companyName,email:c.user?.email||"",projects:projects.filter(p=>String(p.company?._id)===String(c._id)).length,status:c.user?.isActive===false?"Blocked":"Active"})));}catch(e){next(e);}
});
router.get("/projects",authenticate,authorize("admin"),async(req,res,next)=>{
  try{const {projects}=await buildSnapshot();res.json(projects.map(projectForAdmin));}catch(e){next(e);}
});
router.get("/dashboard",authenticate,authorize("admin"),async(req,res,next)=>{
  try{const {analytics,progress}=await buildSnapshot();res.json({...analytics,progress:{totalProjects:progress.totalProjects,completedProjects:progress.completedProjects,ongoingProjects:progress.ongoingProjects,delayedProjects:progress.delayedProjects,averageProgress:progress.averageProgress}});}catch(e){next(e);}
});
router.get("/recommendations",authenticate,authorize("admin"),async(req,res,next)=>{try{const {all}=await buildSnapshot();res.json(all);}catch(e){next(e);}});
router.get("/teams",authenticate,authorize("admin"),async(req,res,next)=>{
  try{
    const {aiProjects,aiStudents}=await buildSnapshot();if(!aiProjects.length)return res.json({project:null,team:[],coveredSkills:[],missingSkills:[],coveragePercentage:0});
    const {generateTeam}=getAiServices();const result=generateTeam(aiProjects[0],aiStudents,3);
    res.json({project:{id:aiProjects[0].id,title:aiProjects[0].title,category:aiProjects[0].category},team:result.team,coveredSkills:result.coveredSkills,missingSkills:result.missingSkills,coveragePercentage:result.coveragePercentage});
  }catch(e){next(e);}
});
router.get("/faculty-matching",authenticate,authorize("admin"),async(req,res,next)=>{
  try{const {aiProjects}=await buildSnapshot();if(!aiProjects.length)return res.json([]);res.json(getAiServices().matchFaculty(aiProjects[0],facultyData));}catch(e){next(e);}
});
router.get("/progress",authenticate,authorize("admin"),async(req,res,next)=>{
  try{const {progress}=await buildSnapshot();res.json({summary:{totalProjects:progress.totalProjects,completedProjects:progress.completedProjects,ongoingProjects:progress.ongoingProjects,delayedProjects:progress.delayedProjects,averageProgress:progress.averageProgress},projects:progress.projects});}catch(e){next(e);}
});
module.exports=router;
