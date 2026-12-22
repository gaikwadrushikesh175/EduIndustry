const fs=require("fs"),path=require("path"),{execFileSync}=require("child_process");
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else if(p.endsWith(".js")){execFileSync(process.execPath,["--check",p],{stdio:"inherit"});console.log("OK",p);}}}
walk(__dirname+"..");
