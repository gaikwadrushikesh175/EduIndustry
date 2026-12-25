require("dotenv").config();
const mongoose=require("mongoose");
const bcrypt=require("bcryptjs");
const User=require("./models/User");
(async()=>{
  try{
    if(!process.env.MONGO_URI)throw new Error("Set MONGO_URI in backend/.env");
    if(!process.env.ADMIN_PASSWORD||process.env.ADMIN_PASSWORD.length<12)throw new Error("Set ADMIN_PASSWORD to at least 12 characters in backend/.env before seeding");
    await mongoose.connect(process.env.MONGO_URI);
    const email=(process.env.ADMIN_EMAIL||"admin@eduindustry.com").trim().toLowerCase();
    let admin=await User.findOne({email});
    if(!admin){
      admin=await User.create({email,password:await bcrypt.hash(process.env.ADMIN_PASSWORD,12),role:"admin"});
      console.log(`Created admin account: ${email}`);
    }else{
      console.log(`Admin account already exists: ${email} (password unchanged)`);
    }
    console.log("Seed completed. No demo student/company/project data was inserted.");
  }catch(e){console.error("Seed failed:",e.message);process.exitCode=1;}
  finally{await mongoose.disconnect().catch(()=>{});}
})();
