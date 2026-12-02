"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const root = path.resolve(__dirname, "../..");
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
function records() {
  const dir = path.join(root, "releases");
  const entries = fs.readdirSync(dir, {withFileTypes:true}).filter(e=>e.isDirectory()).map(e=>{
    const r = read(path.join(dir,e.name,"release.json"));
    if (r.version !== e.name || !/^\d{4}\.(?:[1-9]|1[0-2])\.[1-9]\d*$/.test(r.version) ||
        !Number.isSafeInteger(r.sequence) || r.sequence < 1 || r.notes !== "notes.md" ||
        typeof r.tag !== "string" || typeof r.prerelease !== "boolean") throw Error("Invalid design release: "+e.name);
    return {...r, markdown:fs.readFileSync(path.join(dir,e.name,r.notes),"utf8")};
  }).sort((a,b)=>a.sequence-b.sequence);
  if (!entries.length || new Set(entries.map(r=>r.sequence)).size!==entries.length || new Set(entries.map(r=>r.tag)).size!==entries.length) throw Error("Missing or duplicate release records");
  return entries;
}
function build() {
  const all=records(), latest=all.at(-1);
  const out=path.join(root,"build/artifacts/design"), staging=path.join(out,"staging");
  fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
  fs.cpSync(path.join(root,"source/design"),staging,{recursive:true,filter:p=>!/(?:^|[\\/])node_modules(?:[\\/]|$)/.test(p)});
  const manifest=read(path.join(staging,"package.json"));
  if(manifest.name!=="@kooraseru/design" || manifest.version!=="0.0.0")throw Error("Unexpected package identity or authored version");
  manifest.version=latest.version;
  fs.writeFileSync(path.join(staging,"package.json"),JSON.stringify(manifest,null,2)+"\n");
  fs.writeFileSync(path.join(staging,"CHANGELOG.md"),"# Changelog\n\n"+all.slice().reverse().map(r=>r.markdown.trim()).join("\n\n")+"\n");
  const run=execFileSync(npm,["pack","--json","--ignore-scripts","--pack-destination",out],{cwd:staging,encoding:"utf8",shell:process.platform==="win32"});
  const [packed]=JSON.parse(run), files=new Set(packed.files.map(f=>f.path));
  for(const f of ["package.json","CHANGELOG.md","core.css","home.css","service.css","components.css","themes/dark.css","themes/light.css","themes.toml"])if(!files.has(f))throw Error("Missing package file "+f);
  fs.renameSync(path.join(out,packed.filename),path.join(out,"design.tgz"));
  fs.writeFileSync(path.join(out,"manifest.json"),JSON.stringify({name:manifest.name,version:latest.version,tag:latest.tag,source:latest.source||"HEAD",prerelease:latest.prerelease,integrity:packed.integrity},null,2)+"\n");
  fs.rmSync(staging,{recursive:true,force:true});
  console.log("Staged "+manifest.name+"@"+latest.version);
}
if(require.main===module)build();
module.exports={records,build};
