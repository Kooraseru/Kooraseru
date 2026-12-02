"use strict";
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname,"../..");
const start = "<!-- BEGIN FEATURED PROJECTS -->";
const end = "<!-- END FEATURED PROJECTS -->";
const escape = s => s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
function render(projects) {
  if(!Array.isArray(projects))throw Error("Expected an ordered project array");
  const seen=new Set(), tiles=[];
  for(const p of projects){
    if(!p||typeof p.repository!=="string"||!/^[-\w.]+\/[-\w.]+$/.test(p.repository)||seen.has(p.repository.toLowerCase())||typeof p.name!=="string"||!p.name.trim())throw Error("Invalid or duplicate featured project");
    seen.add(p.repository.toLowerCase());
    if(p.visible===false||p.image==null)continue;
    const {ref,path,width=320}=p.image;
    if(typeof ref!=="string"||!/^[-\w.]+(?:\/[-\w.]+)*$/.test(ref)||typeof path!=="string"||!/^[-\w.]+(?:\/[-\w.]+)*\.(?:png|webp|jpe?g|gif|svg)$/i.test(path)||[...ref.split("/"),...path.split("/")].some(s=>s==="."||s==="..")||!Number.isInteger(width)||width<1||width>320)throw Error("Invalid featured project image: "+p.repository);
    const src="https://raw.githubusercontent.com/"+p.repository+"/"+ref+"/"+path;
    tiles.push('<td align="center" valign="middle" width="320"><a href="https://github.com/'+p.repository+'"><img src="'+escape(src)+'" alt="'+escape(p.name)+'" title="'+escape(p.name)+'" width="'+width+'"></a></td>');
  }
  const rows=[];
  for(let i=0;i<tiles.length;i+=2)rows.push("  <tr>"+tiles.slice(i,i+2).join("")+(i+1===tiles.length?'<td width="320"></td>':"")+"</tr>");
  return [start,'<div align="center">','<table align="center">','<tbody>',...rows,'</tbody>','</table>','</div>',end].join("\n");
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
