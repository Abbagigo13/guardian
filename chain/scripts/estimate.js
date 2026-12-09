const { ethers } = require("hardhat");

async function main() {
  const [A] = await ethers.getSigners();
  const sponsorFactory = await ethers.getContractFactory("GuardianSponsor");
  const targetFactory = await ethers.getContractFactory("ReferenceTarget");

  const sponsorTx = await sponsorFactory.getDeployTransaction(60, ethers.parseUnits("20", "gwei"));
  const targetTx = await targetFactory.getDeployTransaction();
  const price = (await ethers.provider.getFeeData()).gasPrice;

  for (const [name, tx] of [["GuardianSponsor", sponsorTx], ["ReferenceTarget", targetTx]]) {
    const gas = await ethers.provider.estimateGas({ ...tx, from: A.address });
    console.log(name, "estimated gas:", gas.toString(), "| cost:", ethers.formatEther(gas * price), "PHRS");
  }
}
main().catch((e) => { console.error(e.message); process.exit(1); });
