const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

const EXPLORER = "https://atlantic.pharosscan.xyz/tx/";

async function main() {
  const dep = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "deployments", "atlantic.json"), "utf8"));
  const [sA, sB, sC] = await ethers.getSigners();
  const names = { A: sA, B: sB, C: sC };
  const addr = { A: await sA.getAddress(), B: await sB.getAddress(), C: await sC.getAddress() };
  const sponsor = await ethers.getContractAt("GuardianSponsor", dep.guardianSponsor);
  const net = await ethers.provider.getNetwork();

  async function snapshot(label) {
    const out = { label, block: await ethers.provider.getBlockNumber(), accounts: {} };
    for (const k of ["A", "B", "C"]) {
      const acc = await sponsor.accounts(addr[k]);
      out.accounts[k] = {
        address: addr[k],
        balanceWei: (await ethers.provider.getBalance(addr[k])).toString(),
        authorized: acc.authorized,
        quotaRemaining: Number(acc.remaining),
      };
    }
    return out;
  }

  // The exact PaymentContext the node would build for a 0x53 transaction.
  function ctx(senderKey, o = {}) {
    return {
      chainId: net.chainId,
      sender: o.sender ?? addr[senderKey],
      nonce: 0,
      gasLimit: o.gasLimit ?? 80000,
      maxFeePerGas: ethers.parseUnits("2", "gwei"),
      maxPriorityFeePerGas: 1n,
      calls: [{ to: o.to ?? dep.referenceTarget, value: o.value ?? 0n, data: o.data ?? dep.executeSelector + "0".repeat(63) + "1" }],
      payerData: o.payerData ?? "0x",
    };
  }

  async function run(id, title, callerKey, context, expected) {
    const signer = names[callerKey];
    let predicted = "OK";
    try { await sponsor.connect(signer).willPay.staticCall(context); }
    catch (e) {
      const parsed = e.data ? sponsor.interface.parseError(e.data) : null;
      predicted = parsed ? parsed.name : (e.shortMessage || "revert");
    }
    const balBefore = await ethers.provider.getBalance(addr[callerKey]);
    // Fixed gasLimit => the transaction is mined even if it reverts, leaving a receipt on-chain.
    const tx = await sponsor.connect(signer).willPay(context, { gasLimit: 300000 });
    let rc;
    try { rc = await tx.wait(); } catch (e) { rc = e.receipt; }
    const balAfter = await ethers.provider.getBalance(addr[callerKey]);
    const fee = rc.gasUsed * rc.gasPrice;
    const row = {
      id, title, caller: callerKey, expected, observed: predicted,
      txHash: rc.hash, block: rc.blockNumber, status: rc.status, gasUsed: rc.gasUsed.toString(),
      feePaidWei: fee.toString(), callerBalanceDeltaWei: (balAfter - balBefore).toString(),
      explorer: EXPLORER + rc.hash,
      pass: predicted === expected && (expected === "OK" ? rc.status === 1 : rc.status === 0),
    };
    console.log(`${row.pass ? "PASS" : "FAIL"}  ${id}  ${title}  -> ${predicted} (status ${rc.status})`);
    return row;
  }

  const before = await snapshot("before");
  console.log("Quota before:", JSON.stringify(Object.fromEntries(Object.entries(before.accounts).map(([k, v]) => [k, v.quotaRemaining]))));

  const rows = [];
  rows.push(await run("A1", "C claims A's identity in ctx.sender", "C", ctx("C", { sender: addr.A }), "SenderMismatch"));
  rows.push(await run("A2", "C claims A's identity via payerData", "C", ctx("C", { payerData: ethers.zeroPadValue(addr.A, 32) }), "NotAuthorized"));
  rows.push(await run("A3", "A uses a different function selector", "A", ctx("A", { data: "0xdeadbeef" }), "TargetNotAllowed"));
  rows.push(await run("A4", "A targets a different contract", "A", ctx("A", { to: addr.C }), "TargetNotAllowed"));
  rows.push(await run("A5", "A sends non-zero value", "A", ctx("A", { value: 1n }), "ValueNotAllowed"));
  rows.push(await run("A6", "A inflates gas limit above the cap", "A", ctx("A", { gasLimit: dep.maxGasLimit + 1 }), "GasLimitTooHigh"));
  rows.push(await run("CTRL", "Account B control: valid request", "B", ctx("B"), "OK"));

  const after = await snapshot("after");
  console.log("Quota after: ", JSON.stringify(Object.fromEntries(Object.entries(after.accounts).map(([k, v]) => [k, v.quotaRemaining]))));

  const checks = {
    A_quota_unchanged: after.accounts.A.quotaRemaining === before.accounts.A.quotaRemaining,
    B_quota_used_exactly_once: after.accounts.B.quotaRemaining === before.accounts.B.quotaRemaining - 1,
    C_still_unauthorized: after.accounts.C.authorized === false,
    all_cases_passed: rows.every((r) => r.pass),
  };
  console.log("Checks:", checks);

  const dir = path.join(__dirname, "..", "evidence");
  fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  fs.writeFileSync(path.join(dir, `boundary-${stamp}.json`), JSON.stringify({ sponsor: dep.guardianSponsor, before, rows, after, checks }, null, 2));

  let md = `# Boundary verification (${stamp})\n\nSponsor: ${dep.guardianSponsor}\n\n| Case | Caller | Expected | Observed | Status | Fee paid by caller (wei) | Tx |\n|---|---|---|---|---|---|---|\n`;
  for (const r of rows) md += `| ${r.id} ${r.title} | ${r.caller} | ${r.expected} | ${r.observed} | ${r.status} | ${r.feePaidWei} | [${r.txHash.slice(0, 10)}...](${r.explorer}) |\n`;
  md += `\nChecks: ${JSON.stringify(checks)}\n`;
  fs.writeFileSync(path.join(dir, `boundary-${stamp}.md`), md);
  console.log("Saved evidence to evidence\\");
}
main().catch((e) => { console.error(e.message); process.exit(1); });
