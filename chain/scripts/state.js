const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

const ACCOUNTS = {
  A: "0x64d7a5CbC5350e5a510b5D7D82B8e74b8aBe2a54",
  B: "0x6e9BFbC0b70Ac467De196F423C539f88081B2639",
  C: "0xC462FE9e0021EFb98A2c8080fcB7318090516DDf",
};
const FROM_BLOCK = Number(process.env.FROM_BLOCK || 34398900); // just before the first probe
const WINDOW = 1000; // the public RPC rejects log ranges over 1,000 blocks

async function main() {
  const dep = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "deployments", "atlantic-v2.json"), "utf8"));
  const sponsor = await ethers.getContractAt("GuardianSponsor", dep.guardianSponsor);
  const block = await ethers.provider.getBlockNumber();

  const accounts = {};
  for (const [k, a] of Object.entries(ACCOUNTS)) {
    accounts[k] = {
      address: a,
      granted: await sponsor.granted(a),
      quotaRemaining: Number(await sponsor.quota(a)),
      balancePros: ethers.formatEther(await ethers.provider.getBalance(a)),
    };
  }
  const v = await sponsor.vaultStatus();
  const vault = { lockedPros: ethers.formatEther(v[0]), maxGasPriceGwei: ethers.formatUnits(v[1], "gwei"), pendingExitPros: ethers.formatEther(v[2]) };

  const events = [];
  let complete = true;
  const filter = sponsor.filters.Sponsored();
  for (let from = FROM_BLOCK; from <= block; from += WINDOW) {
    const to = Math.min(from + WINDOW - 1, block);
    try {
      const logs = await sponsor.queryFilter(filter, from, to);
      for (const l of logs) {
        events.push({
          block: l.blockNumber, tx: l.transactionHash, sender: l.args.sender, target: l.args.target,
          selector: l.args.selector, gasLimit: Number(l.args.gasLimit), remainingQuota: Number(l.args.remainingQuota),
        });
      }
    } catch (e) {
      complete = false;
      console.log(`Could not read logs for blocks ${from}-${to}:`, e.shortMessage || e.message);
    }
  }

  console.log("Block:", block);
  console.log("Accounts:", JSON.stringify(accounts, null, 2));
  console.log("Vault:", JSON.stringify(vault));
  console.log(`Sponsored events from block ${FROM_BLOCK} to ${block} (complete: ${complete}):`, JSON.stringify(events, null, 2));

  const dir = path.join(__dirname, "..", "evidence");
  fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  fs.writeFileSync(
    path.join(dir, `guardian-state-${stamp}.json`),
    JSON.stringify({ sponsor: dep.guardianSponsor, block, fromBlock: FROM_BLOCK, eventsComplete: complete, accounts, vault, events }, null, 2)
  );
  console.log("Saved evidence\\guardian-state-" + stamp + ".json");
}
main().catch((e) => { console.error(e.shortMessage || e.message); process.exit(1); });
