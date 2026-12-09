const { ethers, network } = require("hardhat");
const fs = require("fs");
const path = require("path");

const ACCOUNT_C = "0xC462FE9e0021EFb98A2c8080fcB7318090516DDf";
const COOLDOWN_SECONDS = 10;                       // min seconds between sponsored requests per account
const MAX_FEE_PER_GAS_CAP = ethers.parseUnits("50", "gwei"); // ceiling for a sponsored request's maxFeePerGas

async function main() {
  const signers = await ethers.getSigners();
  const deployer = signers[2]; // KEY_C is the third key in .env
  const address = await deployer.getAddress();

  if (address.toLowerCase() !== ACCOUNT_C.toLowerCase()) {
    throw new Error("Third key is not Account C (" + address + "). Check KEY_A/KEY_B/KEY_C order in .env");
  }

  const net = await ethers.provider.getNetwork();
  if (net.chainId !== 688689n) throw new Error("Wrong network: " + net.chainId);

  const balance = await ethers.provider.getBalance(address);
  console.log("Deployer (Account C):", address, "| balance:", ethers.formatEther(balance), "PHRS");

  const factory = await ethers.getContractFactory("GuardianSponsor", deployer);
  const deployTx = await factory.getDeployTransaction(COOLDOWN_SECONDS, MAX_FEE_PER_GAS_CAP);
  const gas = await ethers.provider.estimateGas({ ...deployTx, from: address });
  const price = (await ethers.provider.getFeeData()).gasPrice;
  const cost = gas * price;
  console.log("Estimated cost:", ethers.formatEther(cost), "PHRS");
  if (balance < cost * 12n / 10n) throw new Error("Not enough PHRS in Account C for deployment");

  console.log("Deploying GuardianSponsor...");
  const sponsor = await factory.deploy(COOLDOWN_SECONDS, MAX_FEE_PER_GAS_CAP);
  const receipt = await sponsor.deploymentTransaction().wait();
  const addr = await sponsor.getAddress();

  console.log("\nGuardianSponsor deployed at:", addr);
  console.log("Tx hash:", receipt.hash);
  console.log("Block:", receipt.blockNumber, "| gas used:", receipt.gasUsed.toString());
  console.log("Explorer:", "https://atlantic.pharosscan.xyz/address/" + addr);

  const dir = path.join(__dirname, "..", "deployments");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, "atlantic.json"),
    JSON.stringify(
      {
        network: "pharosAtlantic",
        chainId: 688689,
        guardianSponsor: addr,
        owner: address,
        deployTx: receipt.hash,
        deployBlock: receipt.blockNumber,
        cooldownSeconds: COOLDOWN_SECONDS,
        maxFeePerGasCapWei: MAX_FEE_PER_GAS_CAP.toString(),
      },
      null,
      2
    )
  );
  console.log("Saved deployments\\atlantic.json");
}

main().catch((e) => { console.error(e.message); process.exit(1); });
