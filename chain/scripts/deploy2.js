// Deploys GuardianSponsor v2 from Account C and configures it for the official ReferenceApp.
// Sends several real transactions on Atlantic (about 0.001-0.002 PROS in total).
const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

const ACCOUNT_A = "0x64d7a5CbC5350e5a510b5D7D82B8e74b8aBe2a54";
const ACCOUNT_B = "0x6e9BFbC0b70Ac467De196F423C539f88081B2639";
const ACCOUNT_C = "0xC462FE9e0021EFb98A2c8080fcB7318090516DDf";
const REGISTRY = process.env.REGISTRY || "0x6971878d08a820dcd2ac83a879752788ade4f6c5";
const REFERENCE_APP = process.env.REFERENCE_APP || "0x8C8bd92385A2945b1C9Dc3e6E33b4b24E09c0983";
const RUN_SELECTOR = ethers.id("run(uint256)").slice(0, 10);
const FEE_CAP = ethers.parseUnits("10", "gwei"); // sponsor fee ceiling and planned registry gas-price cap
const GAS_CAP = 200000;                           // per-call gas cap for run(uint256)
const QUOTA = 3;                                  // sponsored requests per granted account

async function step(label, p) {
  process.stdout.write(label + " ... ");
  const rc = await (await p).wait();
  console.log("ok | tx", rc.hash);
  return rc.hash;
}

async function main() {
  const [signerA, signerB, signerC] = await ethers.getSigners();
  const c = await signerC.getAddress();
  const local = !!process.env.REGISTRY; // only set by local tests
  if (!local && c.toLowerCase() !== ACCOUNT_C.toLowerCase()) throw new Error("Third key is not Account C");
  const net = await ethers.provider.getNetwork();
  if (!local && net.chainId !== 688689n) throw new Error("Wrong network " + net.chainId);
  const addrA = local ? await signerA.getAddress() : ACCOUNT_A;
  const addrB = local ? await signerB.getAddress() : ACCOUNT_B;

  console.log("Deployer/owner (Account C):", c, "| balance:", ethers.formatEther(await ethers.provider.getBalance(c)), "PROS");
  const txs = {};
  const factory = await ethers.getContractFactory("GuardianSponsor", signerC);
  const sponsor = await factory.deploy(REGISTRY, FEE_CAP);
  const dep = await sponsor.deploymentTransaction().wait();
  txs.deploy = dep.hash;
  const addr = await sponsor.getAddress();
  console.log("GuardianSponsor v2 deployed at", addr, "| tx", dep.hash);

  txs.setPolicy = await step("setPolicy(ReferenceApp.run)", sponsor.setPolicy(REFERENCE_APP, RUN_SELECTOR, true, GAS_CAP));
  txs.grantA = await step("grant A", sponsor.setAccount(addrA, true, QUOTA));
  txs.grantB = await step("grant B", sponsor.setAccount(addrB, true, QUOTA));

  let vaultCapTx = null;
  try {
    vaultCapTx = await step("registry setMaxGasPrice(10 gwei)", sponsor.setVaultMaxGasPrice(FEE_CAP));
  } catch (e) {
    console.log("FAILED:", e.shortMessage || e.message);
    console.log("(Everything else is set up; tell me this message.)");
  }
  txs.setVaultMaxGasPrice = vaultCapTx;
  txs.unpause = await step("unpause", sponsor.setPaused(false));

  const out = {
    version: 2, network: "pharosAtlantic", chainId: 688689, guardianSponsor: addr, owner: c,
    registry: REGISTRY, referenceApp: REFERENCE_APP, runSelector: RUN_SELECTOR,
    feeCapWei: FEE_CAP.toString(), gasCapPerCall: GAS_CAP, quotaPerAccount: QUOTA,
    deployBlock: dep.blockNumber, txs,
  };
  const dir = path.join(__dirname, "..", "deployments");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "atlantic-v2.json"), JSON.stringify(out, null, 2));
  console.log("\nExplorer: https://atlantic.pharosscan.xyz/address/" + addr);
  console.log("Saved deployments\\atlantic-v2.json");
}
main().catch((e) => { console.error(e.shortMessage || e.message); process.exit(1); });
