const router=require("express").Router();
const mongoose=require("mongoose");
const {authenticate,authorize}=require("../middleware/auth");
const Application=require("../models/Application");
const Project=require("../models/Project");
const Student=require("../models/Student");
router.use(authenticate);
function validId(req,res,next){if(!mongoose.isValidObjectId(req.params.id))return res.status(400).json({message:"Invalid id"});next();}
router.post("/",authorize("student"),async(req,res,next)=>{
  try{
    const {projectId,coverLetter=""}=req.body;
    if(!mongoose.isValidObjectId(projectId))return res.status(400).json({message:"A valid projectId is required"});
    const [p,s]=await Promise.all([Project.findById(projectId),Student.findById(req.studentId)]);
    if(!p||p.status!=="Active"||p.deadline<new Date())return res.status(404).json({message:"Project is not open for applications"});
    const a=await Application.create({project:p._id,company:p.company,student:s._id,name:s.name,email:s.email,college:s.college,skills:s.skills,coverLetter});
    res.status(201).json(a);
  }catch(e){if(e.code===11000){e.status=409;e.message="You already applied to this project";}next(e);}
});
router.get("/mine",authorize("student"),async(req,res,next)=>{
  try{res.json(await Application.find({student:req.studentId}).populate({path:"project",select:"title skills duration deadline company",populate:{path:"company",select:"companyName"}}).sort({createdAt:-1}));}catch(e){next(e);}
});
router.delete("/:id",authorize("student"),validId,async(req,res,next)=>{
  try{const a=await Application.findOneAndDelete({_id:req.params.id,student:req.studentId,status:"Pending"});if(!a)return res.status(404).json({message:"Pending application not found"});res.json({message:"Application withdrawn"});}catch(e){next(e);}
});
router.get("/",authorize("company"),async(req,res,next)=>{
  try{
    const filter={company:req.companyId};if(req.query.status)filter.status=String(req.query.status);
    if(req.query.projectId&&mongoose.isValidObjectId(req.query.projectId))filter.project=req.query.projectId;
    res.json(await Application.find(filter).populate("project","title").populate("student","name email college skills").sort({createdAt:-1}));
  }catch(e){next(e);}
});
router.get("/stats",authorize("company"),async(req,res,next)=>{
  try{
    const rows=await Application.aggregate([{$match:{company:new mongoose.Types.ObjectId(String(req.companyId))}},{$group:{_id:"$status",count:{$sum:1}}}]);
    const stats={total:0,Pending:0,Shortlisted:0,Accepted:0,Rejected:0};rows.forEach(x=>{stats[x._id]=x.count;stats.total+=x.count;});res.json(stats);
  }catch(e){next(e);}
});
router.patch("/:id/status",authorize("company"),validId,async(req,res,next)=>{
  try{
    const status=req.body.status;if(!["Pending","Shortlisted","Accepted","Rejected"].includes(status))return res.status(400).json({message:"Invalid application status"});
    const a=await Application.findOneAndUpdate({_id:req.params.id,company:req.companyId},{status},{new:true,runValidators:true});
    if(!a)return res.status(404).json({message:"Application not found"});res.json(a);
  }catch(e){next(e);}
});
module.exports=router;
