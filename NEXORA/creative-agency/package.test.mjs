import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { activateLimits } from "./activate-limits.mjs";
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

test("the package carries the limits of the manifest", () => {
  const plan = buildPlan(office);
  const budgets = [...extension.matchAll(/^ {2}([a-z]+):\n {4}budgetMonthlyCents: (\d+)$/gm)]
    .map(([, key, cents]) => [key, Number(cents)]);
  assert.deepEqual(
    Object.fromEntries(budgets),
    Object.fromEntries(plan.agents.map((agent) => [agent.key, agent.budgetMonthlyCents])),
  );
  assert.equal(extension.match(/maxConcurrentRuns: 1$/gm)?.length, 12);
  assert.equal(extension.match(/maxTurnsPerRun: 40$/gm)?.length, 12);
  assert.equal(extension.match(/timeoutSec: 1800$/gm)?.length, 12);
});

test("a budget of zero is refused, because Paperclip reads it as no limit", () => {
  for (const field of ["defaultBudgetCents", "directorBudgetCents", "companyBudgetCents"]) {
    assert.throws(() => buildPlan({ ...office, policy: { ...office.policy, [field]: 0 } }), /no limit/);
  }
});

function fakeServer({ agents, enforce = true }) {
  const policies = [];
  const calls = [];
  const request = async (method, path, body) => {
    calls.push(`${method} ${path}`);
    if (path.endsWith("/agents")) return agents;
    if (path.endsWith("/budgets/overview")) return { policies };
    const [, scope, scopeId] = /^\/(companies|agents)\/([^/]+)\/budgets$/.exec(path);
    if (enforce) {
      policies.push({ scopeType: scope === "agents" ? "agent" : "company", scopeId,
        amount: body.budgetMonthlyCents, isActive: true, hardStopEnabled: true });
    }
    return {};
  };
  return { request, calls };
}

test("activation sets a policy for the company and for each agent", async () => {
  const { request } = fakeServer({ agents: [
    { id: "a1", name: "Diretor", status: "paused", budgetMonthlyCents: 1000 },
    { id: "a2", name: "Copywriter", status: "paused", budgetMonthlyCents: 500 },
    { id: "a3", name: "Antigo", status: "terminated", budgetMonthlyCents: 0 },
  ] });
  assert.deepEqual(await activateLimits({ request, companyId: "c1", companyBudgetCents: 5000 }), [
    { name: "Empresa", cents: 5000 }, { name: "Diretor", cents: 1000 }, { name: "Copywriter", cents: 500 },
  ]);
});

test("activation changes nothing when an agent has no budget", async () => {
  const { request, calls } = fakeServer({ agents: [{ id: "a1", name: "Diretor", status: "idle", budgetMonthlyCents: 0 }] });
  await assert.rejects(activateLimits({ request, companyId: "c1", companyBudgetCents: 5000 }), /Diretor/);
  assert.deepEqual(calls, ["GET /companies/c1/agents"]);
});

test("activation fails when the server does not enforce the limit", async () => {
  const { request } = fakeServer({ enforce: false,
    agents: [{ id: "a1", name: "Diretor", status: "idle", budgetMonthlyCents: 1000 }] });
  await assert.rejects(activateLimits({ request, companyId: "c1", companyBudgetCents: 5000 }), /não está ativo/);
});
