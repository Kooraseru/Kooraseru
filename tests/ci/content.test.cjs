"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
test("personal repository preserves authored content and historical release",()=>{
 for(const p of ["content/i18n","content/projects","source/design","source/contact","source/website","content/images/profile/welcome.svg"])assert.ok(fs.existsSync(p),p);
 assert.ok(!fs.existsSync(".kero"));
 assert.ok(!fs.existsSync("source/main.c"));
 const record=JSON.parse(fs.readFileSync("releases/2026.10.1/release.json"));
 assert.equal(record.tag,"design-2026.10.1-regular");
 assert.equal(record.source,"bdbc70d48568ae8a4c8dadda7f0a1ce4af0ba1df");
 assert.match(fs.readFileSync("README.md","utf8"),/<table align="center">/);
});
test("ordinary CI cannot publish",()=>{
 for(const file of ["ci","validate","build"])assert.doesNotMatch(fs.readFileSync(".github/workflows/"+file+".yml","utf8"),/packages: write|contents: write|confirm: 'true'|APP_PRIVATE_KEY/);
});
