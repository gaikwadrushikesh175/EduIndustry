const router=require("express").Router();
const {authenticate,authorize}=require("../middleware/auth");
const Company=require("../models/Company");
const Project=require("../models/Project");
router.get("/",authenticate,authorize("admin"),async(req,res,next)=>{
  try{
    const companies=await Company.find().populate("user","email isActive").sort({createdAt:-1});
    const counts=await Project.aggregate([{$group:{_id:"$company",count:{$sum:1}}}]);
    const countMap=new Map(counts.map(x=>[String(x._id),x.count]));
    res.json(companies.map(c=>({ ...c.toObject(), name:c.companyName, email:c.user?.email||"", projects:countMap.get(String(c._id))||0, status:c.user?.isActive===false?"Blocked":"Active" })));
  }catch(e){next(e);}
});
module.exports=router;
