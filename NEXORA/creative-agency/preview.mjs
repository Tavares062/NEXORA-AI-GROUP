import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";

export function buildPlan(manifest) {
  assert.equal(manifest.schemaVersion, 1);
  assert.equal(manifest.office.key, "nexora-creative-agency");
  assert.equal(manifest.agents.length, 12);
  // Paperclip reads a budget of 0 as "no limit", so every budget must be positive.
  const { defaultBudgetCents, directorBudgetCents, companyBudgetCents } = manifest.policy;
  for (const cents of [defaultBudgetCents, directorBudgetCents, companyBudgetCents]) {
    assert.ok(Number.isInteger(cents) && cents > 0, "Budgets must be positive: 0 means no limit");
  }
  const keys = new Set();
  const names = new Set();
  const agents = [];
  for (const agent of manifest.agents) {
    assert.ok(agent.key && agent.name && agent.mission);
    assert.ok(!keys.has(agent.key) && !names.has(agent.name), "Duplicate agent");
    assert.equal(agent.enabled, false);
    if (agent.key === "director") assert.equal(agent.reportsTo, null);
    else assert.equal(agent.reportsTo, "director");
    assert.ok(agent.reportsTo === null || keys.has(agent.reportsTo), "Manager must precede report");
    keys.add(agent.key);
    names.add(agent.name);
    agents.push({ key: agent.key, name: agent.name, title: agent.name,
      capabilities: agent.mission, managerKey: agent.reportsTo,
      budgetMonthlyCents: agent.key === "director" ? directorBudgetCents : defaultBudgetCents, metadata: { nexoraOffice: manifest.office.key, nexoraAgentKey: agent.key },
      activation: "blocked-pending-runtime-validation" });
  }
  assert.ok(keys.has("director"));
  for (const key of ["externalPublishingRequiresApproval","externalOutreachRequiresApproval","adSpendRequiresApproval"]) assert.equal(manifest.policy[key], true);
  assert.equal(manifest.policy.credentialsInRepository, false);
  return { mode: "preview-only", company: { name: manifest.office.name, description: "NEXORA Creative Agency", budgetMonthlyCents: companyBudgetCents }, agents };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const manifest = JSON.parse(await readFile(new URL("./office.json", import.meta.url), "utf8"));
  console.log(JSON.stringify(buildPlan(manifest), null, 2));
}
