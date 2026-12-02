"use strict";
const fs = require("node:fs");
const path = require("node:path");
const render = function(name,mime,base64){if(!/^[a-z0-9-]+$/i.test(name)||!/^image\/(png|jpeg|webp|gif)$/.test(mime)||!/^[A-Za-z0-9+/]+={0,2}$/.test(base64))throw Error("Invalid sponsor avatar");return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="156" height="104" viewBox="0 0 156 104" role="img" aria-labelledby="name">
  <title id="name">${name}</title>
  <defs><clipPath id="circle"><circle cx="78" cy="38" r="32"/></clipPath></defs>
  <style>
    .surface{fill:#0d1117}.label{fill:#f0f6fc}
    @media(prefers-color-scheme:light){.surface{fill:#ffffff}.label{fill:#1f2328}}
  </style>
  <rect class="surface" width="156" height="104"/>
  <image x="46" y="6" width="64" height="64" preserveAspectRatio="xMidYMid slice" clip-path="url(#circle)" xlink:href="data:${mime};base64,${base64}"/>
  <text class="label" x="78" y="90" font-family="system-ui,Segoe UI,sans-serif" font-size="13" font-weight="500" text-anchor="middle">${name}</text>
</svg>\n`;};
const root = path.resolve(__dirname,"../..");
const sponsors = JSON.parse(fs.readFileSync(path.join(root,"config/profile/sponsors.json"),"utf8"));
async function main(){
  const images = await Promise.all(sponsors.map(async name=>{
    if(!/^[a-z0-9-]+$/i.test(name))throw Error("Invalid sponsor username");
    const response=await fetch("https://github.com/"+name+".png?size=256",{signal:AbortSignal.timeout(15000)});
    const mime=response.headers.get("content-type")?.split(";")[0];
    if(!response.ok||!/^image\/(png|jpeg|webp|gif)$/.test(mime||""))throw Error("Avatar unavailable: "+name);
    const bytes=Buffer.from(await response.arrayBuffer());
    if(!bytes.length||bytes.length>2000000)throw Error("Unexpected avatar size: "+name);
    return {name,svg:render(name,mime,bytes.toString("base64"))};
  }));
  const out=path.join(root,"content/images/profile/sponsors");
  fs.mkdirSync(out,{recursive:true});
  for(const {name,svg} of images)fs.writeFileSync(path.join(out,name+".svg"),svg);
}
main().catch(e=>{console.error(e);process.exitCode=1;});
