"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict");
const {readToml,locales,record}=require("../../../content/i18n/render.cjs");
function validate(){
 const ids=new Set(), required=["id","title","description","details","status","tags"], allowed=new Set([...required,"link","image","images","startDate","endDate","translations"]);
 const declared=new Set(locales("content").locales.map(x=>x.key));
 for(const name of fs.readdirSync("content/projects").filter(x=>x.endsWith(".toml")).sort()){
  const p=readToml("content/projects/"+name);
  for(const k of required)assert(Object.hasOwn(p,k),name+": missing "+k);
  for(const k of Object.keys(p))assert(allowed.has(k),name+": unknown field "+k);
  assert(typeof p.id==="string"&&!ids.has(p.id),name+": invalid or duplicate id "+p.id);ids.add(p.id);
  assert(["released","unreleased"].includes(p.status),name+": invalid status");
  assert(Array.isArray(p.tags)&&p.tags.every(x=>typeof x==="string"),name+": tags must contain strings");
  if(p.images!==undefined)assert(Array.isArray(p.images)&&p.images.every(x=>typeof x==="string"&&x.length),name+": images must contain paths");
  if(p.translations!==undefined){
   assert(record(p.translations),name+": translations must be a table");
   for(const [locale,values] of Object.entries(p.translations)){
    assert(declared.has(locale)&&record(values),name+": invalid translation locale "+locale);
    for(const [key,value] of Object.entries(values))assert(["title","description","details"].includes(key)&&typeof value==="string",name+": invalid translation "+key);
   }
  }
 }
 console.log("Validated "+ids.size+" project TOML files");
}
if(require.main===module)validate();
module.exports={validate};
