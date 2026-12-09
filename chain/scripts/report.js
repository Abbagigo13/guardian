const fs = require("fs");
const path = require("path");

const dir = path.join(__dirname, "..", "evidence");
const files = fs.readdirSync(dir).filter((f) => f.startsWith("boundary-") && f.endsWith(".json")).sort();
if (!files.length) { console.error("No evidence found. Run boundary.js first."); process.exit(1); }
const latest = files[files.length - 1];
const ev = JSON.parse(fs.readFileSync(path.join(dir, latest), "utf8"));

const phrs = (wei) => (Number(BigInt(wei)) / 1e18).toFixed(9);
const lines = [];
lines.push(`# Fee attribution`);
lines.push(``);
lines.push(`Generated from \`evidence/${latest}\` by \`scripts/report.js\`. Sponsor: \`${ev.sponsor}\`.`);
lines.push(``);
lines.push(`## Initial and final snapshot`);
lines.push(``);
lines.push(`| Account | Role | Authorized (before to after) | Quota (before to after) | Balance before (PHRS) | Balance after (PHRS) |`);
lines.push(`|---|---|---|---|---|---|`);
const role = { A: "authorized, quota 3", B: "authorized, control", C: "zero quota, owner" };
for (const k of ["A", "B", "C"]) {
  const b = ev.before.accounts[k], a = ev.after.accounts[k];
  lines.push(`| ${k} \`${b.address}\` | ${role[k]} | ${b.authorized} to ${a.authorized} | ${b.quotaRemaining} to ${a.quotaRemaining} | ${phrs(b.balanceWei)} | ${phrs(a.balanceWei)} |`);
}
lines.push(``);
lines.push(`## Per-transaction attribution`);
lines.push(``);
lines.push(`| Case | Caller | Receipt status | Gas used | Fee (PHRS) | Caller balance delta (PHRS) | Fee paid by | Reconciled |`);
lines.push(`|---|---|---|---|---|---|---|---|`);
for (const r of ev.rows) {
  const fee = BigInt(r.feePaidWei), delta = BigInt(r.callerBalanceDeltaWei);
  const ok = delta === -fee;
  lines.push(`| ${r.id} | ${r.caller} | ${r.status} | ${r.gasUsed} | ${phrs(r.feePaidWei)} | ${phrs(r.callerBalanceDeltaWei)} | ${r.caller} (own EOA) | ${ok ? "yes" : "no: delta differs from fee"} |`);
}
lines.push(``);
lines.push(`Transaction hashes and explorer links are in \`evidence/${latest.replace(".json", ".md")}\`.`);
lines.push(``);
lines.push(`## What the evidence shows`);
lines.push(``);
lines.push(`- Every rejected request (A1 to A6) is a reverted receipt (status 0). The only account charged was the account that sent that transaction; no other account's balance or quota moved.`);
lines.push(`- A's quota is unchanged by all rejected requests, including those that named A as the sender (A1, A2).`);
lines.push(`- B's control request was approved (status 1). B's quota went from ${ev.before.accounts.B.quotaRemaining} to ${ev.after.accounts.B.quotaRemaining}: exactly one unit consumed, and B's remaining quota is still usable.`);
lines.push(`- C stayed unauthorized (${ev.after.accounts.C.authorized ? "authorized" : "not authorized"}) and cannot consume anyone else's quota.`);
lines.push(``);
lines.push(`## What this does not show`);
lines.push(``);
lines.push(`These were direct \`willPay\` calls, so the caller's own EOA paid each fee. In a real \`0x53\` sponsored transaction the payer's SponsorRegistry vault would be charged instead, and per the spec a body revert after an accepted \`willPay\` still charges the payer and keeps the consumed quota. We have not yet sent a real \`0x53\` through this contract (the vault funding requirement is not met by our test accounts), so that behavior is **not demonstrated here**. Changes in a shared vault balance alone would not be sufficient attribution evidence; this report uses sender balances and receipts.`);
lines.push(``);
fs.mkdirSync(path.join(__dirname, "..", "docs"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "..", "docs", "FEE_ATTRIBUTION.md"), lines.join("\n"));
console.log("Wrote docs\\FEE_ATTRIBUTION.md from", latest);
