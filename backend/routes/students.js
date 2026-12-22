const router = require("express").Router();
const mongoose = require("mongoose");
const { authenticate, authorize } = require("../middleware/auth");
const Student = require("../models/Student");
const { studentSkillObjects } = require("../utils/format");
router.get("/me", authenticate, authorize("student"), async (req,res,next) => {
  try { const s = await Student.findById(req.studentId); if (!s) return res.status(404).json({message:"Student profile not found"}); res.json(s); }
  catch(e){next(e);}
});
router.put("/me", authenticate, authorize("student"), async (req,res,next) => {
  try {
    const allowed=["name","college","course","year","branch","skills","interests","bio","availableDurationWeeks"];
    const update={};
    allowed.forEach(k=>{if(req.body[k]!==undefined) update[k]=Array.isArray(req.body[k])?req.body[k].join(", "):req.body[k];});
    const s=await Student.findByIdAndUpdate(req.studentId,update,{new:true,runValidators:true});
    res.json(s);
  } catch(e){next(e);}
});
router.post("/me/skills", authenticate, authorize("student"), async(req,res,next)=>{
  try{
    const skill=String(req.body.skill||"").trim(); if(!skill) return res.status(400).json({message:"skill is required"});
    const s=await Student.findById(req.studentId); const list=studentSkillObjects(s.skills).map(x=>x.name);
    if(!list.some(x=>x.toLowerCase()===skill.toLowerCase())) list.push(skill);
    s.skills=list.join(", "); await s.save(); res.json(s);
  }catch(e){next(e);}
});
router.delete("/me/skills/:skill", authenticate, authorize("student"), async(req,res,next)=>{
  try{
    const s=await Student.findById(req.studentId);
    s.skills=studentSkillObjects(s.skills).map(x=>x.name).filter(x=>x.toLowerCase()!==decodeURIComponent(req.params.skill).toLowerCase()).join(", ");
    await s.save(); res.json(s);
  }catch(e){next(e);}
});
// Admin compatibility endpoint: protected; admin dashboard must send an admin JWT.
router.get("/", authenticate, authorize("admin"), async(req,res,next)=>{
  try {
    const rows=await Student.find().populate("user","email isActive").sort({createdAt:-1});
    res.json(rows.map(s=>({...s.toObject(),skills:studentSkillObjects(s.skills),status:s.user?.isActive===false?"Blocked":"Active"})));
  }catch(e){next(e);}
});
module.exports=router;
