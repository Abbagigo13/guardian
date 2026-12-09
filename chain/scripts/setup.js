const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

const A = "0x64d7a5CbC5350e5a510b5D7D82B8e74b8aBe2a54";
const B = "0x6e9BFbC0b70Ac467De196F423C539f88081B2639";
const C = "0xC462FE9e0021EFb98A2c8080fcB7318090516DDf";
const QUOTA = 3;
const MAX_GAS_LIMIT = 100000;

async function main() {
  const file = path.join(__dirname, "..", "deployments", "atlantic.json");
  const dep = JSON.parse(fs.readFileSync(file, "utf8"));
  const [, , signerC] = await ethers.getSigners();
  if ((await signerC.getAddress()).toLowerCase() !== C.toLowerCase()) throw new Error("Third key is not Account C");

  const sponsor = await ethers.getContractAt("GuardianSponsor", dep.guardianSponsor, signerC);
  const txs = {};

  console.log("1/4 Deploying ReferenceTarget...");
  const target = await (await ethers.getContractFactory("ReferenceTarget", signerC)).deploy();
  const r1 = await target.deploymentTransaction().wait();
  const targetAddr = await target.getAddress();
  txs.deployTarget = r1.hash;
  console.log("   ReferenceTarget:", targetAddr, "| tx:", r1.hash);

  const selector = target.interface.getFunction("execute").selector;

  console.log("2/4 setPolicy(execute) ...");
  const r2 = await (await sponsor.setPolicy(targetAddr, selector, true, MAX_GAS_LIMIT)).wait();
  txs.setPolicy = r2.hash;
  console.log("   tx:", r2.hash);

  console.log("3/4 setAccount(A) ...");
  const r3 = await (await sponsor.setAccount(A, true, QUOTA)).wait();
  txs.setAccountA = r3.hash;
  console.log("   tx:", r3.hash);

  console.log("4/4 setAccount(B) ...");
  const r4 = await (await sponsor.setAccount(B, true, QUOTA)).wait();
  txs.setAccountB = r4.hash;
  console.log("   tx:", r4.hash);

  dep.referenceTarget = targetAddr;
  dep.executeSelector = selector;
  dep.maxGasLimit = MAX_GAS_LIMIT;
  dep.quotaPerAccount = QUOTA;
  dep.setupTxs = txs;
  fs.writeFileSync(file, JSON.stringify(dep, null, 2));

  console.log("\nA:", JSON.stringify((await sponsor.accounts(A)).toString()));
  console.log("B:", JSON.stringify((await sponsor.accounts(B)).toString()));
  console.log("C:", JSON.stringify((await sponsor.accounts(C)).toString()), "(not authorized)");
  console.log("C balance left:", ethers.formatEther(await ethers.provider.getBalance(C)), "PHRS");
  console.log("Saved to deployments\\atlantic.json");
}
main().catch((e) => { console.error(e.message); process.exit(1); });
