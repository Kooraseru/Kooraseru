"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), os = require("node:os");
const { parseRepositoryRemote, targetRepository, identity, analyze, present } = require("./readiness.cjs");

test("origin parser supports HTTPS and SSH without using a network connection", () => {
  assert.equal(parseRepositoryRemote("https://github.com/Example/Project.git"), "Example/Project");
  assert.equal(parseRepositoryRemote("git@github.com:Example/Project.git"), "Example/Project");
  assert.equal(parseRepositoryRemote("ssh://git@github.com/Example/Project.git"), "Example/Project");
  assert.equal(parseRepositoryRemote("https://example.com/not-github"), null);
});
test("repository target is scoped to [github] and may use current", () => {
  assert.equal(targetRepository('[github]\nrepository = "current"\n\n[github.aliases]\nexample = "foo/bar"\n'), "current");
  assert.equal(targetRepository('[github]\nrepository = "a/b"\n[github.bootstrap]\n'), "a/b");
});
test("event context handles custom default branch without hardcoded source", () => {
  const context = identity({ GITHUB_REPOSITORY: "Other/Repository", CI_DEFAULT_BRANCH: "development" }, __dirname);
  assert.deepEqual(context, { repository: "Other/Repository", defaultBranch: "development" });
});
test("new repository readiness requires no hosted credentials", () => {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"readiness-"));
  try {
    for(const file of [".github/workflows/ci.yml",".github/workflows/publish.yml","dependencies/dependencies.json","dependencies/dependencies.lock","config/template.json","config/targets.toml"]){
      fs.mkdirSync(path.dirname(path.join(dir,file)),{recursive:true});
      fs.copyFileSync(path.resolve(__dirname,"../../../..",file),path.join(dir,file));
    }
    const env={GITHUB_REPOSITORY:"Other/Repository",CI_DEFAULT_BRANCH:"development"};
    const report=analyze(dir,env);
    assert.equal(report.ready,true,present(report));
    assert.equal(report.configuredRepository,"current");
    assert.equal(report.defaultBranch,"development");
    assert.equal(report.generatedBranchConfigured,false);
    assert.equal(report.publicationEnabled,false);
    fs.mkdirSync(path.join(dir,"config/branches"),{recursive:true});
    fs.writeFileSync(path.join(dir,"config/branches/main.toml"),"[branch]\n");
    assert.equal(analyze(dir,env).generatedBranchConfigured,true);
    fs.writeFileSync(path.join(dir,"config/branches/main.toml"),"invalid");
    assert.equal(analyze(dir,env).ready,false);
  } finally {fs.rmSync(dir,{recursive:true,force:true});}
});
