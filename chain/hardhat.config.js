require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: {
    version: "0.8.24",
    settings: { optimizer: { enabled: true, runs: 200 }, evmVersion: "cancun" },
  },
  networks: {
    pharosAtlantic: {
      url: process.env.PHAROS_RPC_URL || "https://atlantic.dplabs-internal.com",
      chainId: 688689,
      accounts: [process.env.KEY_A, process.env.KEY_B, process.env.KEY_C].filter(Boolean),
    },
  },
};
