const { expect } = require("chai");
const { ethers } = require("hardhat");

const D = { Approved: 0, Paused: 1, WrongChain: 2, SenderMismatch: 3, BadCallShape: 4, ValueNotAllowed: 5, TargetNotAllowed: 6, GasLimitZero: 7, GasLimitTooHigh: 8, FeeTooHigh: 9, NotAuthorized: 10, QuotaExhausted: 11 };

describe("GuardianSponsor (Atlantic rules)", function () {
  let sponsor, registry, target, owner, A, B, C, selector, targetAddr;
  const MAX_GAS = 100_000n;
  const FEE_CAP = ethers.parseUnits("10", "gwei");

  async function ctxFor(sender, o = {}) {
    const { chainId } = await ethers.provider.getNetwork();
    return {
      chainId, sender: sender.address, nonce: 0, gasLimit: 80_000,
      maxFeePerGas: ethers.parseUnits("2", "gwei"), effectivePriorityFeePerGas: 1n,
      calls: [{ to: o.to ?? targetAddr, value: o.value ?? 0n, data: o.data ?? target.interface.encodeFunctionData("execute", [1]) }],
      payerData: "0x", ...(o.ctx ?? {}),
    };
  }
  const decision = async (ctx) => Number((await sponsor.checkPayment(ctx))[0]);

  beforeEach(async () => {
    [owner, A, B, C] = await ethers.getSigners();
    registry = await (await ethers.getContractFactory("MockRegistry")).deploy();
    target = await (await ethers.getContractFactory("ReferenceTarget")).deploy();
    targetAddr = await target.getAddress();
    sponsor = await (await ethers.getContractFactory("GuardianSponsor")).deploy(await registry.getAddress(), FEE_CAP);
    selector = target.interface.getFunction("execute").selector;
    await sponsor.setPolicy(targetAddr, selector, true, MAX_GAS);
    await sponsor.setAccount(A.address, true, 3);
    await sponsor.setAccount(B.address, true, 3);
    await sponsor.setPaused(false);
  });

  it("uses the official willPay selector and deploys paused", async () => {
    expect(sponsor.interface.getFunction("willPay").selector).to.equal("0x1e0cf379");
    const fresh = await (await ethers.getContractFactory("GuardianSponsor")).deploy(await registry.getAddress(), FEE_CAP);
    expect(await fresh.paused()).to.equal(true);
  });

  it("approves a valid request, returns canonical true and spends one unit of the sender's quota only", async () => {
    const ctx = await ctxFor(A);
    expect(await decision(ctx)).to.equal(D.Approved);
    expect(await sponsor.connect(A).willPay.staticCall(ctx)).to.equal(true);
    await expect(sponsor.connect(A).willPay(ctx)).to.emit(sponsor, "Sponsored");
    expect(await sponsor.quota(A.address)).to.equal(2);
    expect(await sponsor.quota(B.address)).to.equal(3);
  });

  describe("declines by returning false (never reverts) and writes nothing", () => {
    // [name, builder, expected checkPayment decision or null for caller-dependent cases]
    const cases = [
      ["C spoofs A in ctx.sender", async () => ({ caller: C, ctx: await ctxFor(A) }), null],
      ["C is not granted", async () => ({ caller: C, ctx: await ctxFor(C) }), D.NotAuthorized],
      ["C claims A via payerData", async () => ({ caller: C, ctx: await ctxFor(C, { ctx: { payerData: ethers.zeroPadValue(A.address, 32) } }) }), D.NotAuthorized],
      ["wrong selector", async () => ({ caller: A, ctx: await ctxFor(A, { data: "0xdeadbeef" }) }), D.TargetNotAllowed],
      ["wrong target", async () => ({ caller: A, ctx: await ctxFor(A, { to: C.address }) }), D.TargetNotAllowed],
      ["non-zero value", async () => ({ caller: A, ctx: await ctxFor(A, { value: 1n }) }), D.ValueNotAllowed],
      ["gas limit above cap", async () => ({ caller: A, ctx: await ctxFor(A, { ctx: { gasLimit: Number(MAX_GAS) + 1 } }) }), D.GasLimitTooHigh],
      ["zero gas limit", async () => ({ caller: A, ctx: await ctxFor(A, { ctx: { gasLimit: 0 } }) }), D.GasLimitZero],
      ["fee above ceiling", async () => ({ caller: A, ctx: await ctxFor(A, { ctx: { maxFeePerGas: FEE_CAP + 1n } }) }), D.FeeTooHigh],
      ["wrong chain", async () => ({ caller: A, ctx: await ctxFor(A, { ctx: { chainId: 1 } }) }), D.WrongChain],
      ["two calls", async () => { const ctx = await ctxFor(A); ctx.calls = [ctx.calls[0], ctx.calls[0]]; return { caller: A, ctx }; }, D.BadCallShape],
      ["calldata shorter than a selector", async () => ({ caller: A, ctx: await ctxFor(A, { data: "0x1234" }) }), D.BadCallShape],
    ];
    for (const [name, build, expected] of cases) {
      it(name, async () => {
        const { caller, ctx } = await build();
        expect(await sponsor.connect(caller).willPay.staticCall(ctx)).to.equal(false);
        if (expected !== null) expect(await decision(ctx)).to.equal(expected);
        await sponsor.connect(caller).willPay(ctx); // mined, returns false, no state written
        expect(await sponsor.quota(A.address)).to.equal(3);
        expect(await sponsor.quota(B.address)).to.equal(3);
        expect(await sponsor.quota(C.address)).to.equal(0);
      });
    }
  });

  it("a spoofing caller's direct call can only ever describe itself", async () => {
    // C names itself honestly but is not granted: declined. C naming A: declined. A's quota never moves.
    expect(await sponsor.connect(C).willPay.staticCall(await ctxFor(C))).to.equal(false);
    expect(await sponsor.connect(C).willPay.staticCall(await ctxFor(A))).to.equal(false);
  });

  it("exhausts A's fixed quota while B's quota is untouched", async () => {
    const ctx = await ctxFor(A);
    for (let i = 0; i < 3; i++) await sponsor.connect(A).willPay(ctx);
    expect(await sponsor.quota(A.address)).to.equal(0);
    expect(await decision(ctx)).to.equal(D.QuotaExhausted);
    expect(await sponsor.connect(A).willPay.staticCall(ctx)).to.equal(false);
    expect(await sponsor.quota(B.address)).to.equal(3);
    expect(await sponsor.connect(B).willPay.staticCall(await ctxFor(B))).to.equal(true);
  });

  it("pausing declines everything", async () => {
    await sponsor.setPaused(true);
    expect(await decision(await ctxFor(A))).to.equal(D.Paused);
    expect(await sponsor.connect(A).willPay.staticCall(await ctxFor(A))).to.equal(false);
  });

  it("only the owner can configure, pause or touch the vault", async () => {
    await expect(sponsor.connect(A).setAccount(A.address, true, 99)).to.be.revertedWithCustomError(sponsor, "NotOwner");
    await expect(sponsor.connect(A).setPolicy(targetAddr, selector, true, 1)).to.be.revertedWithCustomError(sponsor, "NotOwner");
    await expect(sponsor.connect(A).setPaused(true)).to.be.revertedWithCustomError(sponsor, "NotOwner");
    await expect(sponsor.connect(A).fundAndLock({ value: 1n })).to.be.revertedWithCustomError(sponsor, "NotOwner");
    await expect(sponsor.connect(A).setVaultMaxGasPrice(1n)).to.be.revertedWithCustomError(sponsor, "NotOwner");
  });

  it("forwards vault operations to the registry (cap first, then lock)", async () => {
    await sponsor.setVaultMaxGasPrice(FEE_CAP);
    await sponsor.fundAndLock({ value: ethers.parseEther("1") });
    const [locked, cap, pending] = await sponsor.vaultStatus();
    expect(cap).to.equal(FEE_CAP);
    expect(locked).to.equal(ethers.parseEther("1"));
    expect(pending).to.equal(0n);
  });

  it("is deterministic: willPay path never reads block time, number or hash", async () => {
    const src = require("fs").readFileSync(require("path").join(__dirname, "..", "contracts", "GuardianSponsor.sol"), "utf8");
    const code = src.split("\n").filter((l) => !l.trim().startsWith("//") && !l.trim().startsWith("///") && !l.trim().startsWith("*")).join("\n");
    expect(code).to.not.match(/block\.(timestamp|number)|blockhash/);
  });

  it("writes only the sender's own slot (per-sender accounting keeps senders parallel)", async () => {
    // Approve for A and B and confirm the only state difference is each sender's own quota entry.
    await sponsor.connect(A).willPay(await ctxFor(A));
    await sponsor.connect(B).willPay(await ctxFor(B));
    expect(await sponsor.quota(A.address)).to.equal(2);
    expect(await sponsor.quota(B.address)).to.equal(2);
    expect(await sponsor.granted(A.address)).to.equal(true);
  });
});
