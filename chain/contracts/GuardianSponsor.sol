// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ISponsor, ISponsorRegistry, PaymentContext, Call} from "./interfaces/ISponsor.sol";

/// @title GuardianSponsor
/// @notice A reusable `willPay` policy for Pharos Atlantic sponsored (0x53) transactions that
/// protects a sponsor's vault from unauthorized use, inflated gas limits and quota draining.
///
/// Design rules taken from the Atlantic sponsor-policy notes:
///   * deterministic: no block.timestamp / number / blockhash, no external calls in willPay;
///   * decline by returning `false` (never reverts), so an eth_call preview can show the reason
///     through `checkPayment`;
///   * the only slot written in willPay is the sender's own `quota` entry, so sponsored
///     transactions from different senders stay parallel (no shared counters);
///   * identity is `msg.sender` (the node calls willPay as the recovered sender); `payerData`
///     is ignored, so it cannot be used to claim another account's identity.
///
/// Worst-case exposure per account = quota * gasCap(selector) * maxFeePerGasCap (wei). The
/// registry settles real gasUsed * price from the locked vault, so bounding gas limit, fee and
/// number of calls bounds what one account can ever cost the sponsor.
contract GuardianSponsor is ISponsor {
    /// @notice Outcome of the policy check. Index 0 is the only approval.
    enum Decision {
        Approved,
        Paused,
        WrongChain,
        SenderMismatch,
        BadCallShape,
        ValueNotAllowed,
        TargetNotAllowed,
        GasLimitZero,
        GasLimitTooHigh,
        FeeTooHigh,
        NotAuthorized,
        QuotaExhausted
    }

    struct Policy {
        bool allowed;
        uint64 maxGasLimit;
    }

    ISponsorRegistry public immutable registry;

    address public owner;
    bool public paused;                 // deploys paused: fund and lock the vault first
    uint256 public maxFeePerGasCap;     // ceiling for ctx.maxFeePerGas (wei)

    mapping(address target => mapping(bytes4 selector => Policy)) public policies;
    mapping(address account => bool) public granted;   // read-only inside willPay
    mapping(address account => uint256) public quota;  // the only slot willPay writes

    event Sponsored(address indexed sender, address indexed target, bytes4 indexed selector, uint64 gasLimit, uint256 remainingQuota);
    event PolicySet(address indexed target, bytes4 indexed selector, bool allowed, uint64 maxGasLimit);
    event AccountSet(address indexed account, bool granted, uint256 quota);
    event MaxFeeSet(uint256 maxFeePerGas);
    event PausedSet(bool paused);
    event OwnerTransferred(address indexed from, address indexed to);

    error NotOwner();
    error ZeroAddress();
    error TransferFailed();

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    constructor(address registry_, uint256 maxFeePerGasCap_) {
        if (registry_ == address(0)) revert ZeroAddress();
        registry = ISponsorRegistry(registry_);
        maxFeePerGasCap = maxFeePerGasCap_;
        owner = msg.sender;
        paused = true;
        emit OwnerTransferred(address(0), msg.sender);
        emit PausedSet(true);
    }

    // ------------------------------------------------------------------ sponsorship
    /// @inheritdoc ISponsor
    function willPay(PaymentContext calldata ctx) external returns (bool) {
        (Decision d, bytes4 selector) = _evaluate(ctx, msg.sender);
        if (d != Decision.Approved) return false;

        uint256 remaining = quota[msg.sender] - 1;
        quota[msg.sender] = remaining;
        emit Sponsored(msg.sender, ctx.calls[0].to, selector, ctx.gasLimit, remaining);
        return true;
    }

    /// @notice Read-only preview: the decision `willPay` would make if `ctx.sender` sent `ctx`.
    /// @dev Evaluates the latest state; another transaction in the same block can still change it.
    function checkPayment(PaymentContext calldata ctx) external view returns (Decision decision, uint256 remainingQuota) {
        (decision,) = _evaluate(ctx, ctx.sender);
        remainingQuota = quota[ctx.sender];
    }

    function _evaluate(PaymentContext calldata ctx, address caller) internal view returns (Decision, bytes4 selector) {
        if (paused) return (Decision.Paused, 0);
        if (ctx.sender != caller) return (Decision.SenderMismatch, 0);
        if (ctx.chainId != block.chainid) return (Decision.WrongChain, 0);
        if (ctx.calls.length != 1) return (Decision.BadCallShape, 0);

        Call calldata c = ctx.calls[0];
        if (c.value != 0) return (Decision.ValueNotAllowed, 0);
        if (c.data.length < 4) return (Decision.BadCallShape, 0);
        selector = bytes4(c.data[0:4]);

        Policy memory p = policies[c.to][selector];
        if (!p.allowed) return (Decision.TargetNotAllowed, selector);
        if (ctx.gasLimit == 0) return (Decision.GasLimitZero, selector);
        if (ctx.gasLimit > p.maxGasLimit) return (Decision.GasLimitTooHigh, selector);
        if (ctx.maxFeePerGas > maxFeePerGasCap) return (Decision.FeeTooHigh, selector);
        if (!granted[caller]) return (Decision.NotAuthorized, selector);
        if (quota[caller] == 0) return (Decision.QuotaExhausted, selector);
        return (Decision.Approved, selector);
    }

    // ------------------------------------------------------------------ administration
    function setPolicy(address target, bytes4 selector, bool allowed, uint64 maxGasLimit) external onlyOwner {
        if (target == address(0)) revert ZeroAddress();
        policies[target][selector] = Policy(allowed, maxGasLimit);
        emit PolicySet(target, selector, allowed, maxGasLimit);
    }

    /// @notice Grants an account a fixed number of sponsored requests (no automatic top-up).
    function setAccount(address account, bool isGranted, uint256 requests) external onlyOwner {
        if (account == address(0)) revert ZeroAddress();
        granted[account] = isGranted;
        quota[account] = requests;
        emit AccountSet(account, isGranted, requests);
    }

    function setMaxFeePerGasCap(uint256 cap) external onlyOwner {
        maxFeePerGasCap = cap;
        emit MaxFeeSet(cap);
    }

    function setPaused(bool p) external onlyOwner {
        paused = p;
        emit PausedSet(p);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert ZeroAddress();
        emit OwnerTransferred(owner, newOwner);
        owner = newOwner;
    }

    // ------------------------------------------------------------------ vault (SponsorRegistry)
    /// @notice Sets this sponsor's registry gas-price cap. Call before locking; raising it raises the water level.
    function setVaultMaxGasPrice(uint256 priceWei) external onlyOwner {
        registry.setMaxGasPrice(priceWei);
    }

    /// @notice Locks `msg.value` in the registry for this sponsor.
    function fundAndLock() external payable onlyOwner {
        registry.lockFor{value: msg.value}(address(this));
    }

    function requestVaultExit() external onlyOwner {
        registry.withdraw(registry.lockedBalanceOf(address(this)));
    }

    function claimVaultExit() external onlyOwner {
        registry.claim();
        _sweep(payable(owner));
    }

    function sweep(address payable to) external onlyOwner {
        if (to == address(0)) revert ZeroAddress();
        _sweep(to);
    }

    function vaultStatus() external view returns (uint256 lockedWei, uint256 maxGasPriceWei, uint256 pendingExitWei, uint256 exitReadyBlock) {
        lockedWei = registry.lockedBalanceOf(address(this));
        maxGasPriceWei = registry.maxGasPriceOf(address(this));
        (pendingExitWei, exitReadyBlock) = registry.withdrawalOf(address(this));
    }

    function _sweep(address payable to) internal {
        uint256 amount = address(this).balance;
        if (amount == 0) return;
        (bool ok,) = to.call{value: amount}("");
        if (!ok) revert TransferFailed();
    }

    receive() external payable {}
}
