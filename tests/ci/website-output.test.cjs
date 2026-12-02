const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
test("website retains public routes and assets",()=>{
 for(const p of ["index.html","CNAME","mod-mail/index.html","gcloud/index.html","design/core.css","design/reference/index.html","js/projects.js","assets/confetti/kooraseru.webp"])assert.ok(fs.existsSync("build/github/pages/"+p),p);
 const page=fs.readFileSync("build/github/pages/index.html","utf8");
 assert.doesNotMatch(page,/\{\{(?:l10n|project|theme):/);
});
