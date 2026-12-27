import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

// A company import stores each agent's budget but creates no budget policy, and
// only a policy stops an agent. This creates the policies and checks them.
export async function activateLimits({ request, companyId, companyBudgetCents }) {
  const agents = (await request("GET", `/companies/${companyId}/agents`))
    .filter((agent) => agent.status !== "terminated");
  const unlimited = agents.filter((agent) => !(agent.budgetMonthlyCents > 0)).map((agent) => agent.name);
  if (unlimited.length > 0) throw new Error(`Agentes sem orçamento, ou seja, sem limite: ${unlimited.join(", ")}`);

  const limits = [
    { name: "Empresa", scopeType: "company", scopeId: companyId, path: "companies", cents: companyBudgetCents },
    ...agents.map((agent) => ({
      name: agent.name, scopeType: "agent", scopeId: agent.id, path: "agents", cents: agent.budgetMonthlyCents,
    })),
  ];
  for (const limit of limits) {
    await request("PATCH", `/${limit.path}/${limit.scopeId}/budgets`, { budgetMonthlyCents: limit.cents });
  }

  const { policies } = await request("GET", `/companies/${companyId}/budgets/overview`);
  for (const limit of limits) {
    const active = policies.some((policy) => policy.scopeType === limit.scopeType && policy.scopeId === limit.scopeId
      && policy.amount === limit.cents && policy.isActive && policy.hardStopEnabled);
    if (!active) throw new Error(`O limite de ${limit.name} não está ativo no servidor`);
  }
  return limits.map(({ name, cents }) => ({ name, cents }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { values } = parseArgs({ options: { "company-id": { type: "string" }, office: { type: "string", default: "creative-agency" } } });
  const companyId = values["company-id"];
  if (!companyId) throw new Error("Informe --company-id <id da empresa>");
  if (!["creative-agency", "main-office"].includes(values.office)) throw new Error("Use --office creative-agency ou --office main-office");
  const office = JSON.parse(await readFile(new URL(`../${values.office}/office.json`, import.meta.url), "utf8"));
  const base = (process.env.PAPERCLIP_API_URL ?? "http://127.0.0.1:3100").replace(/\/+(api\/*)?$/, "");
  const key = process.env.PAPERCLIP_API_KEY;
  const request = async (method, path, body) => {
    const response = await fetch(`${base}/api${path}`, {
      method,
      headers: { "content-type": "application/json", ...(key ? { authorization: `Bearer ${key}` } : {}) },
      body: body && JSON.stringify(body),
    });
    if (!response.ok) throw new Error(`${method} ${path}: ${response.status} ${await response.text()}`);
    return response.json();
  };
  const limits = await activateLimits({ request, companyId, companyBudgetCents: office.policy.companyBudgetCents });
  for (const { name, cents } of limits) console.log(`${name}: US$ ${(cents / 100).toFixed(2)} por mês`);
}
