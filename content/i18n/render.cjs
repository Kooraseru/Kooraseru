"use strict";
const fs = require("node:fs");
const path = require("node:path");
const toml = require("../../dependencies/packages/core/dependencyLoader/vendor/toml.cjs");
const assert = require("node:assert/strict");
const readToml = file => toml.parse(fs.readFileSync(file,"utf8"));
const record = v => v!==null && typeof v==="object" && !Array.isArray(v);
function locales(root="."){
 const file=path.join(root,"i18n/locales.toml"), config=readToml(file);
 assert(Array.isArray(config.locales)&&config.locales.length>0,file+" contains no locales");
 assert(typeof config.default==="string",file+" has no default locale");
 const seen=new Set();
 for(const locale of config.locales){
  assert(record(locale)&&["key","language","htmlLang","fontFamily"].every(k=>typeof locale[k]==="string")&&!seen.has(locale.key),"invalid or duplicate locale entry");
  seen.add(locale.key);
 }
 assert(seen.has(config.default),"default locale is not declared");
 return config;
}
function catalog(root,name){
 const result=Object.create(null), config=locales(root);
 function flatten(node,key){
  assert(record(node),"invalid localization node: "+key);
  if(Object.hasOwn(node,"values")){
   assert(key&&record(node.values)&&typeof node.values[config.default]==="string",key+" is missing "+config.default);
   result[key]=node.values;return;
  }
  for(const [part,child] of Object.entries(node))flatten(child,key?key+"."+part:part);
 }
 flatten(readToml(path.join(root,"i18n",name+".toml")),"");
 return result;
}
function text(root,template,locale,links){
 const entries=catalog(root,"site"), fallback=locales(root).default;
 return template.replace(/\{\{\s*l10n:site\.([\w.-]+)\s*\}\}/g,(_,key)=>{
  assert(Object.hasOwn(entries,key),"unknown localization key: site."+key);
  const values=entries[key], value=Object.hasOwn(values,locale??fallback)?values[locale??fallback]:values[fallback];
  assert(typeof value==="string","missing localization: site."+key);return value;
 }).replace(/\{\{\s*link:([\w.-]+)\s*\}\}/g,(_,key)=>{
  assert(links&&Object.hasOwn(links,key)&&typeof links[key]==="string","unknown document link: "+key);return links[key];
 });
}
function validate(root){
 const declared=new Set(locales(root).locales.map(x=>x.key)), entries=catalog(root,"site");
 for(const [key,values] of Object.entries(entries))for(const [locale,value] of Object.entries(values))assert(declared.has(locale)&&typeof value==="string","invalid locale value: "+key+"."+locale);
 for(const group of readToml(path.join(root,"i18n/skills.toml")).groups)assert(Object.hasOwn(entries,group.titleKey),"unknown skills title: "+group.titleKey);
}
module.exports={readToml,locales,catalog,text,validate,record};
