const router=require("express").Router();
const {authenticate,authorize}=require("../middleware/auth");
const Company=require("../models/Company");
router.use(authenticate,authorize("company"));
router.get("/profile",async(req,res,next)=>{
  try{const c=await Company.findById(req.companyId);if(!c)return res.status(404).json({message:"Company profile not found"});res.json({...c.toObject(),email:req.user.email});}catch(e){next(e);}
});
router.put("/profile",async(req,res,next)=>{
  try{
    const allowed=["companyName","industry","website","location","description","phone"];const update={};
    allowed.forEach(k=>{if(req.body[k]!==undefined)update[k]=req.body[k];});
    const c=await Company.findByIdAndUpdate(req.companyId,update,{new:true,runValidators:true});
    res.json({...c.toObject(),email:req.user.email});
  }catch(e){next(e);}
});
module.exports=router;
