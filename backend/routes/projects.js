const router=require("express").Router();
const mongoose=require("mongoose");
const {authenticate,authorize}=require("../middleware/auth");
const Project=require("../models/Project");
const Application=require("../models/Application");
const {projectForAdmin}=require("../utils/format");
const FIELDS=["title","description","skills","duration","projectType","students","deadline","status","category","tags"];
function pick(body){const out={};FIELDS.forEach(k=>{if(body[k]!==undefined)out[k]=Array.isArray(body[k])?body[k].join(", "):body[k];});return out;}
function validId(req,res,next){if(!mongoose.isValidObjectId(req.params.id))return res.status(400).json({message:"Invalid id"});next();}
const esc=s=>String(s).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
router.get("/public",async(req,res,next)=>{
  try{
    const filter={status:"Active",deadline:{$gte:new Date()}};
    if(req.query.search){const rx=new RegExp(esc(req.query.search),"i");filter.$or=[{title:rx},{description:rx},{skills:rx}];}
    if(req.query.skill)filter.skills=new RegExp(esc(req.query.skill),"i");
    if(req.query.type)filter.projectType=String(req.query.type);
    const rows=await Project.find(filter).populate("company","companyName industry location website").sort({createdAt:-1});
    res.json(rows);
  }catch(e){next(e);}
});
router.get("/public/:id",validId,async(req,res,next)=>{
  try{const p=await Project.findOne({_id:req.params.id,status:"Active"}).populate("company","companyName industry location website description");if(!p)return res.status(404).json({message:"Project not found"});res.json(p);}catch(e){next(e);}
});
router.use(authenticate);
router.get("/mine",authorize("company"),async(req,res,next)=>{try{res.json(await Project.find({company:req.companyId}).sort({createdAt:-1}));}catch(e){next(e);}});
router.get("/",async(req,res,next)=>{
  try{
    if(req.user.role==="admin"){
      const rows=await Project.find().populate("company","companyName").sort({createdAt:-1});
      return res.json(rows.map(projectForAdmin));
    }
    if(req.user.role!=="company") return res.status(403).json({message:"You do not have permission"});
    res.json(await Project.find({company:req.companyId}).sort({createdAt:-1}));
  }catch(e){next(e);}
});
router.post("/",authorize("company"),async(req,res,next)=>{
  try{const p=await Project.create({...pick(req.body),company:req.companyId,status:"Active"});res.status(201).json(p);}
  catch(e){if(e.name==="ValidationError")e.status=400;next(e);}
});
router.get("/:id",authorize("company"),validId,async(req,res,next)=>{
  try{const p=await Project.findOne({_id:req.params.id,company:req.companyId});if(!p)return res.status(404).json({message:"Project not found"});res.json(p);}catch(e){next(e);}
});
router.put("/:id",authorize("company"),validId,async(req,res,next)=>{
  try{const p=await Project.findOneAndUpdate({_id:req.params.id,company:req.companyId},pick(req.body),{new:true,runValidators:true});if(!p)return res.status(404).json({message:"Project not found"});res.json(p);}
  catch(e){if(e.name==="ValidationError")e.status=400;next(e);}
});
router.delete("/:id",authorize("company"),validId,async(req,res,next)=>{
  try{const p=await Project.findOneAndDelete({_id:req.params.id,company:req.companyId});if(!p)return res.status(404).json({message:"Project not found"});await Application.deleteMany({project:p._id});res.json({message:"Project deleted"});}catch(e){next(e);}
});
module.exports=router;
