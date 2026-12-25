const router=require("express").Router();
const mongoose=require("mongoose");
const {authenticate,authorize}=require("../middleware/auth");
const User=require("../models/User");
const Student=require("../models/Student");
const Company=require("../models/Company");
const Project=require("../models/Project");
const Application=require("../models/Application");
router.use(authenticate,authorize("admin"));
router.get("/stats",async(req,res,next)=>{
  try{
    const [students,companies,projects,activeProjects,applications,accepted]=await Promise.all([
      Student.countDocuments(),Company.countDocuments(),Project.countDocuments(),Project.countDocuments({status:"Active"}),Application.countDocuments(),Application.countDocuments({status:"Accepted"})
    ]);
    res.json({students,companies,projects,activeProjects,applications,accepted});
  }catch(e){next(e);}
});
router.get("/students",async(req,res,next)=>{try{res.json(await Student.find().populate("user","email isActive").sort({createdAt:-1}));}catch(e){next(e);}});
router.get("/companies",async(req,res,next)=>{try{res.json(await Company.find().populate("user","email isActive").sort({createdAt:-1}));}catch(e){next(e);}});
router.get("/projects",async(req,res,next)=>{try{res.json(await Project.find().populate("company","companyName").sort({createdAt:-1}));}catch(e){next(e);}});
router.get("/applications",async(req,res,next)=>{try{res.json(await Application.find().populate("student","name email").populate("project","title").populate("company","companyName").sort({createdAt:-1}));}catch(e){next(e);}});
router.patch("/users/:id/active",async(req,res,next)=>{
  try{
    if(!mongoose.isValidObjectId(req.params.id))return res.status(400).json({message:"Invalid user id"});
    if(typeof req.body.isActive!=="boolean")return res.status(400).json({message:"isActive must be true or false"});
    const u=await User.findById(req.params.id);if(!u)return res.status(404).json({message:"User not found"});
    if(u.role==="admin")return res.status(400).json({message:"Admin account cannot be disabled here"});
    u.isActive=req.body.isActive;await u.save();res.json({id:u._id,email:u.email,role:u.role,isActive:u.isActive});
  }catch(e){next(e);}
});
router.delete("/projects/:id",async(req,res,next)=>{
  try{
    if(!mongoose.isValidObjectId(req.params.id))return res.status(400).json({message:"Invalid project id"});
    const p=await Project.findByIdAndDelete(req.params.id);if(!p)return res.status(404).json({message:"Project not found"});
    await Application.deleteMany({project:p._id});res.json({message:"Project removed"});
  }catch(e){next(e);}
});
module.exports=router;
