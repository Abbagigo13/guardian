// Reproducible preflight decisions from the deployed GuardianSponsor v2 (read-only, free).
// Each row: inputs -> decision -> reason, at a stated block height.
const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

const NAMES = ["Approved", "Paused", "WrongChain", "SenderMismatch", "BadCallShape", "ValueNotAllowed", "TargetNotAllowed", "GasLimitZero", "GasLimitTooHigh", "FeeTooHigh", "NotAuthorized", "QuotaExhausted"];
const REASON = {
  Approved: "all policy checks pass",
  SenderMismatch: "ctx.sender differs from the account making the request (identity spoof)",
  TargetNotAllowed: "target and selector are not on the allowlist",
  ValueNotAllowed: "sponsored calls may not carry value",
  GasLimitTooHigh: "gas limit exceeds the per-selector cap",
  FeeTooHigh: "maxFeePerGas exceeds the sponsor's fee ceiling",
  NotAuthorized: "account has no grant",
  QuotaExhausted: "account has used its fixed quota",
};

async function main() {
  const dep = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "deployments", "atlantic-v2.json"), "utf8"));
  const [sA, sB, sC] = await ethers.getSigners();
  const who = { A: sA, B: sB, C: sC };
  const addr = { A: await sA.getAddress(), B: await sB.getAddress(), C: await sC.getAddress() };
  const sponsor = await ethers.getContractAt("GuardianSponsor", dep.guardianSponsor);
  const net = await ethers.provider.getNetwork();
  const block = await ethers.provider.getBlockNumber();
  const run = (n) => dep.runSelector + n.toString(16).padStart(64, "0");

  const ctx = (sender, o = {}) => ({
    chainId: net.chainId, sender: addr[sender] ?? sender, nonce: 0, gasLimit: o.gas ?? 60000,
    maxFeePerGas: ethers.parseUnits(String(o.feeGwei ?? 1), "gwei"), effectivePriorityFeePerGas: 0n,
    calls: [{ to: o.to ?? dep.referenceApp, value: o.value ?? 0n, data: o.data ?? run(1) }], payerData: "0x",
  });

  const cases = [
    ["P1", "A sends run(1)", "A", ctx("A")],
    ["P2", "B sends run(1) (control)", "B", ctx("B")],
    ["P3", "C sends the same run(1) (no grant)", "C", ctx("C")],
    ["P4", "C claims A's identity in ctx.sender", "C", ctx("A"), true],
    ["P5", "A calls ping() (selector not allowlisted)", "A", ctx("A", { data: ethers.id("ping()").slice(0, 10) })],
    ["P6", "A targets a different contract", "A", ctx("A", { to: addr.C })],
    ["P7", "A sends non-zero value", "A", ctx("A", { value: 1n })],
    ["P8", "A inflates gas limit above the cap", "A", ctx("A", { gas: dep.gasCapPerCall + 1 })],
    ["P9", "A signs maxFeePerGas 11 gwei", "A", ctx("A", { feeGwei: 11 })],
  ];

  const rows = [];
  for (const [id, title, caller, c, asCaller] of cases) {
    let decision, remaining;
    if (asCaller) {
      const ok = await sponsor.connect(who[caller]).willPay.staticCall(c);
      decision = ok ? "Approved" : "SenderMismatch";
      remaining = Number(await sponsor.quota(addr.A));
    } else {
      const r = await sponsor.checkPayment(c);
      decision = NAMES[Number(r[0])];
      remaining = Number(r[1]);
    }
    rows.push({ id, title, caller, inputs: { sender: c.sender, to: c.calls[0].to, selector: c.calls[0].data.slice(0, 10), value: c.calls[0].value.toString(), gasLimit: c.gasLimit, maxFeePerGasGwei: Number(ethers.formatUnits(c.maxFeePerGas, "gwei")) }, decision, reason: REASON[decision] ?? decision, quotaOfSender: remaining });
    console.log(id.padEnd(3), title.padEnd(45), "->", decision);
  }

  const dir = path.join(__dirname, "..", "evidence");
  fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  fs.writeFileSync(path.join(dir, `decisions-${stamp}.json`), JSON.stringify({ sponsor: dep.guardianSponsor, block, rows }, null, 2));
  let md = `# Preflight decisions (block ${block})\n\nSponsor: ${dep.guardianSponsor}\n\n| Case | Inputs | Decision | Reason |\n|---|---|---|---|\n`;
  for (const r of rows) md += `| ${r.id} ${r.title} | sender ${r.inputs.sender.slice(0, 8)}…, selector ${r.inputs.selector}, value ${r.inputs.value}, gas ${r.inputs.gasLimit}, fee ${r.inputs.maxFeePerGasGwei} gwei | ${r.decision} | ${r.reason} |\n`;
  fs.writeFileSync(path.join(dir, `decisions-${stamp}.md`), md);
  console.log("Saved evidence\\decisions-" + stamp + ".(json|md)");
}
main().catch((e) => { console.error(e.shortMessage || e.message); process.exit(1); });
