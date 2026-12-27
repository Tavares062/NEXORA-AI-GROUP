import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { buildPlan } from "./preview.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const office = JSON.parse(read("office.json"));
const agentSlugs = readdirSync(new URL("package/agents/", import.meta.url)).sort();
const skillSlugs = readdirSync(new URL("package/skills/", import.meta.url)).sort();
const extension = read("package/.paperclip.yaml");

function frontmatter(path) {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(read(path));
  assert.ok(match, `${path} needs frontmatter`);
  const field = (name) => new RegExp(`^${name}: (.+)$`, "m").exec(match[1])?.[1];
  const skills = [...match[1].matchAll(/^ {2}- (.+)$/gm)].map((entry) => entry[1]);
  return { field, skills, body: match[2] };
}

test("the package has exactly the agents of the manifest", () => {
  assert.equal(buildPlan(office).agents.length, 12);
  assert.deepEqual(agentSlugs, office.agents.map((agent) => agent.key).sort());
  const configured = [...extension.matchAll(/^ {2}([a-z]+):$/gm)].map((entry) => entry[1]).sort();
  assert.deepEqual(configured, agentSlugs);
});

test("each agent keeps its name, manager and mission, and has instructions", () => {
  for (const agent of office.agents) {
    const doc = frontmatter(`package/agents/${agent.key}/AGENTS.md`);
    assert.equal(doc.field("name"), agent.name);
    assert.equal(doc.field("reportsTo"), String(agent.reportsTo));
    assert.ok(extension.includes(`capabilities: ${JSON.stringify(agent.mission)}`), agent.key);
    assert.match(doc.body, /## Regras fixas/);
    assert.match(doc.body, /Não publique/);
  }
});

test("every skill that an agent uses exists, and every skill is used", () => {
  const used = new Set(agentSlugs.flatMap((slug) => frontmatter(`package/agents/${slug}/AGENTS.md`).skills));
  assert.deepEqual([...used].sort(), skillSlugs);
  for (const slug of skillSlugs) assert.equal(frontmatter(`package/skills/${slug}/SKILL.md`).field("name"), slug);
});

test("hiring needs approval and no agent may hire", () => {
  assert.match(extension, /^ {2}requireBoardApprovalForNewAgents: true$/m);
  assert.equal(extension.match(/canCreateAgents: false/g)?.length, 12);
  assert.doesNotMatch(extension, /canCreateAgents: true/);
});
