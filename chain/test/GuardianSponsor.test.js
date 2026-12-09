const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("GuardianSponsor", function () {
  let sponsor, target, owner, A, B, C, selector, targetAddr;
  const MAX_GAS = 100_000n;
  const FEE_CAP = ethers.parseUnits("5", "gwei");
  const COOLDOWN = 60;

  // Builds the exact PaymentContext the node would build for a 0x53 transaction.
  async function ctxFor(sender, overrides = {}) {
    const { chainId } = await ethers.provider.getNetwork();
    const data = overrides.data ?? target.interface.encodeFunctionData("execute", [1]);
    return {
      chainId,
      sender: sender.address,
      nonce: 0,
      gasLimit: 80_000,
      maxFeePerGas: ethers.parseUnits("2", "gwei"),
      maxPriorityFeePerGas: 1n,
      calls: [{ to: overrides.to ?? targetAddr, value: overrides.value ?? 0n, data }],
      payerData: "0x",
      ...(overrides.ctx ?? {}),
    };
  }

  beforeEach(async () => {
    [owner, A, B, C] = await ethers.getSigners();
    target = await (await ethers.getContractFactory("ReferenceTarget")).deploy();
    targetAddr = await target.getAddress();
    sponsor = await (await ethers.getContractFactory("GuardianSponsor")).deploy(COOLDOWN, FEE_CAP);
    selector = target.interface.getFunction("execute").selector;
    await sponsor.setPolicy(targetAddr, selector, true, MAX_GAS);
    await sponsor.setAccount(A.address, true, 3);
    await sponsor.setAccount(B.address, true, 3);
    // C is intentionally never authorized (zero quota)
  });

  it("advertises ERC-165 and the ISponsor interface id", async () => {
    expect(await sponsor.supportsInterface("0x01ffc9a7")).to.equal(true);
    expect(await sponsor.supportsInterface("0x1e0cf379")).to.equal(true);
    expect(await sponsor.supportsInterface("0xffffffff")).to.equal(false);
    expect(sponsor.interface.getFunction("willPay").selector).to.equal("0x1e0cf379");
  });

  it("approves a valid request and consumes exactly one unit of quota", async () => {
    const ctx = await ctxFor(A);
    expect(await sponsor.connect(A).willPay.staticCall(ctx)).to.equal(true);
    await expect(sponsor.connect(A).willPay(ctx)).to.emit(sponsor, "Sponsored");
    expect((await sponsor.accounts(A.address)).remaining).to.equal(2);
    expect((await sponsor.accounts(B.address)).remaining).to.equal(3);
  });

  describe("A. identity and call isolation", () => {
    it("blocks Account C claiming Account A's identity in the context", async () => {
      const ctx = await ctxFor(A); // sender field says A, but C is the caller
      await expect(sponsor.connect(C).willPay(ctx)).to.be.revertedWithCustomError(sponsor, "SenderMismatch");
      expect((await sponsor.accounts(A.address)).remaining).to.equal(3);
    });

    it("blocks C claiming A's identity through payerData", async () => {
      const ctx = await ctxFor(C, { ctx: { payerData: ethers.zeroPadValue(A.address, 32) } });
      await expect(sponsor.connect(C).willPay(ctx)).to.be.revertedWithCustomError(sponsor, "NotAuthorized");
      expect((await sponsor.accounts(A.address)).remaining).to.equal(3);
    });

    it("blocks a different target contract", async () => {
      const ctx = await ctxFor(A, { to: C.address });
      await expect(sponsor.connect(A).willPay(ctx)).to.be.revertedWithCustomError(sponsor, "TargetNotAllowed");
    });

    it("blocks a different function selector", async () => {
      const ctx = await ctxFor(A, { data: "0xdeadbeef" });
      await expect(sponsor.connect(A).willPay(ctx)).to.be.revertedWithCustomError(sponsor, "TargetNotAllowed");
    });

    it("blocks calldata shorter than a selector", async () => {
      const ctx = await ctxFor(A, { data: "0x1234" });
      await expect(sponsor.connect(A).willPay(ctx)).to.be.revertedWithCustomError(sponsor, "BadCallShape");
    });

    it("blocks a non-zero value", async () => {
      const ctx = await ctxFor(A, { value: 1n });
      await expect(sponsor.connect(A).willPay(ctx)).to.be.revertedWithCustomError(sponsor, "ValueNotAllowed");
    });

    it("blocks a gas limit above the per-selector cap", async () => {
      const ctx = await ctxFor(A, { ctx: { gasLimit: Number(MAX_GAS) + 1 } });
      await expect(sponsor.connect(A).willPay(ctx)).to.be.revertedWithCustomError(sponsor, "GasLimitTooHigh");
    });

    it("blocks a zero gas limit, an excessive fee and a wrong chain id", async () => {
      await expect(sponsor.connect(A).willPay(await ctxFor(A, { ctx: { gasLimit: 0 } }))).to.be.revertedWithCustomError(sponsor, "GasLimitZero");
      await expect(sponsor.connect(A).willPay(await ctxFor(A, { ctx: { maxFeePerGas: FEE_CAP + 1n } }))).to.be.revertedWithCustomError(sponsor, "FeeTooHigh");
      await expect(sponsor.connect(A).willPay(await ctxFor(A, { ctx: { chainId: 1 } }))).to.be.revertedWithCustomError(sponsor, "WrongChain");
    });

    it("rejects multi-call contexts", async () => {
      const ctx = await ctxFor(A);
      ctx.calls = [ctx.calls[0], ctx.calls[0]];
      await expect(sponsor.connect(A).willPay(ctx)).to.be.revertedWithCustomError(sponsor, "BadCallShape");
    });

    it("rejected requests never touch A's or B's quota", async () => {
      await sponsor.connect(C).willPay.staticCall(await ctxFor(C)).catch(() => {});
      await sponsor.connect(A).willPay.staticCall(await ctxFor(A, { value: 1n })).catch(() => {});
      expect((await sponsor.accounts(A.address)).remaining).to.equal(3);
      expect((await sponsor.accounts(B.address)).remaining).to.equal(3);
    });
  });

  describe("B. quota, cooldown and isolation", () => {
    it("enforces the cooldown, then allows again after it passes", async () => {
      const ctx = await ctxFor(A);
      await sponsor.connect(A).willPay(ctx);
      await expect(sponsor.connect(A).willPay(ctx)).to.be.revertedWithCustomError(sponsor, "CooldownActive");
      await time.increase(COOLDOWN + 1);
      await sponsor.connect(A).willPay(ctx);
      expect((await sponsor.accounts(A.address)).remaining).to.equal(1);
    });

    it("exhausts A's fixed quota while B's reserved quota stays intact", async () => {
      const ctx = await ctxFor(A);
      for (let i = 0; i < 3; i++) {
        await sponsor.connect(A).willPay(ctx);
        await time.increase(COOLDOWN + 1);
      }
      await expect(sponsor.connect(A).willPay(ctx)).to.be.revertedWithCustomError(sponsor, "QuotaExhausted");
      expect((await sponsor.accounts(B.address)).remaining).to.equal(3);
      expect(await sponsor.connect(B).willPay.staticCall(await ctxFor(B))).to.equal(true);
    });

    it("an application revert still consumes quota (state survives the body revert)", async () => {
      // willPay is accepted first, then the body (execute(0)) reverts; quota stays spent.
      await sponsor.connect(A).willPay(await ctxFor(A, { data: target.interface.encodeFunctionData("execute", [0]) }));
      await expect(target.connect(A).execute(0)).to.be.revertedWith("zero");
      expect((await sponsor.accounts(A.address)).remaining).to.equal(2);
    });
  });

  describe("admin", () => {
    it("only the owner can configure and pause", async () => {
      await expect(sponsor.connect(A).setAccount(A.address, true, 99)).to.be.revertedWithCustomError(sponsor, "NotOwner");
      await expect(sponsor.connect(A).setPolicy(targetAddr, selector, true, 1)).to.be.revertedWithCustomError(sponsor, "NotOwner");
      await sponsor.setPaused(true);
      await expect(sponsor.connect(A).willPay(await ctxFor(A))).to.be.revertedWithCustomError(sponsor, "Paused");
    });
  });
});
