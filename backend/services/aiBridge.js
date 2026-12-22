// Reuses the AI algorithms already present in ../ai-matching-engine.
function getAiServices(){
  const base="../../ai-matching-engine/services/";
  try{
    return {
      generateRecommendations:require(base+"matchingEngine").generateRecommendations,
      generateTeam:require(base+"teamFormation"),
      matchFaculty:require(base+"facultyMatching"),
      generateAdminAnalytics:require(base+"adminAnalytics"),
      generateProgressReport:require(base+"progressTracker")
    };
  }catch(err){
    const wrapped=new Error("AI engine files were not found. Keep ai-matching-engine beside backend in the EduIndustry root.");
    wrapped.cause=err;wrapped.status=503;throw wrapped;
  }
}
module.exports={getAiServices};
