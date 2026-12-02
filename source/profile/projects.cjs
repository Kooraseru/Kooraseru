"use strict";
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname,"../..");
const start = "<!-- BEGIN FEATURED PROJECTS -->";
const end = "<!-- END FEATURED PROJECTS -->";
const escape = s => s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
function render(projects) {
  if(!Array.isArray(projects))throw Error("Expected an ordered project array");
  const seen=new Set();
  const rows=projects.filter(p=>p.visible!==false).map(p=>{
    if(!/^[\w.-]+\/[\w.-]+$/.test(p.repository)||seen.has(p.repository.toLowerCase())||typeof p.name!=="string"||!p.name.trim()||typeof p.description!=="string"||!p.description.trim())throw Error("Invalid or duplicate featured project");
    seen.add(p.repository.toLowerCase());
    return '  <tr><td align="left"><a href="https://github.com/'+p.repository+'">'+escape(p.name)+'</a></td><td align="left">'+escape(p.description)+'</td></tr>';
  });
  return [start,'<div align="center">','<table align="center">','<thead>','  <tr><th align="center">project</th><th align="center">what it does</th></tr>','</thead>','<tbody>',...rows,'</tbody>','</table>','</div>',end].join("\n");
}
function update(readme,projects) {
  if(readme.split(start).length!==2||readme.split(end).length!==2||readme.indexOf(start)>readme.indexOf(end))throw Error("README needs exactly one featured project region");
  return readme.slice(0,readme.indexOf(start))+render(projects)+readme.slice(readme.indexOf(end)+end.length);
}
if(require.main===module){
 const file=path.join(root,"README.md"), old=fs.readFileSync(file,"utf8"), next=update(old,JSON.parse(fs.readFileSync(path.join(root,"config/profile/projects.json"),"utf8")));
 if(process.argv.includes("--check")){if(next!==old)throw Error("Featured projects are stale; run node source/profile/projects.cjs");}
 else fs.writeFileSync(file,next);
}
module.exports={render,update};
