const { ethers, network } = require("hardhat");

const EXPECTED = {
  A: "0x64d7a5CbC5350e5a510b5D7D82B8e74b8aBe2a54",
  B: "0x6e9BFbC0b70Ac467De196F423C539f88081B2639",
  C: "0xC462FE9e0021EFb98A2c8080fcB7318090516DDf",
};

async function main() {
  const signers = await ethers.getSigners();
  const net = await ethers.provider.getNetwork();
  console.log("Network:", network.name, "| chainId:", net.chainId.toString());
  console.log("Latest block:", await ethers.provider.getBlockNumber());

  if (signers.length !== 3) {
    console.log("Expected 3 keys (KEY_A, KEY_B, KEY_C) in .env but found", signers.length);
    return;
  }

  const names = ["A", "B", "C"];
  for (let i = 0; i < 3; i++) {
    const addr = await signers[i].getAddress();
    const bal = await ethers.provider.getBalance(addr);
    const nonce = await ethers.provider.getTransactionCount(addr);
    const ok = addr.toLowerCase() === EXPECTED[names[i]].toLowerCase();
    console.log(
      `Account ${names[i]}: ${addr} | matches email: ${ok ? "YES" : "NO <-- check the key order in .env"} | balance: ${ethers.formatEther(bal)} PHRS | nonce: ${nonce}`
    );
  }

  const fee = await ethers.provider.getFeeData();
  console.log("Gas price (gwei):", fee.gasPrice ? ethers.formatUnits(fee.gasPrice, "gwei") : "n/a");
}

main().catch((e) => { console.error(e.message); process.exit(1); });
