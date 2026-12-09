// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ISponsor, IERC165, PaymentContext, Call} from "./interfaces/ISponsor.sol";

/// @title GuardianSponsor
/// @notice A willPay policy for Pharos 0x53 sponsored transactions that protects a
/// sponsor's budget from unauthorized use, gas-limit inflation and quota draining.
///
/// Checks, in order (a failed check reverts with a specific error; the node treats
/// a revert as an authorization failure and rolls the frame back):
///   1.  not paused
///   2.  ctx.sender == msg.sender        -> nobody can claim another account's identity
///   3.  ctx.chainId == block.chainid    -> no cross-chain replay of a context
///   4.  exactly one call, zero value, calldata has a 4-byte selector
///   5.  (target, selector) is allowlisted
///   6.  gasLimit is non-zero and <= the per-selector cap (stops inflated gas limits)
///   7.  maxFeePerGas <= global fee ceiling
///   8.  sender is authorized and has remaining quota
///   9.  cooldown since the sender's last sponsored request has passed
/// On success quota is decremented. State written here survives a later body revert
/// (spec: accepted authorization effects are outside the body's rollback boundary),
/// so an application revert still consumes quota, exactly like it consumes gas.
contract GuardianSponsor is ISponsor, IERC165 {
    // ---------------------------------------------------------------- errors
    error NotOwner();
    error Paused();
    error SenderMismatch();
    error WrongChain();
    error BadCallShape();
    error ValueNotAllowed();
    error TargetNotAllowed();
    error GasLimitTooHigh();
    error GasLimitZero();
    error FeeTooHigh();
    error NotAuthorized();
    error QuotaExhausted();
    error CooldownActive();
    error ZeroAddress();

    // ---------------------------------------------------------------- events
    event Sponsored(address indexed sender, address indexed target, bytes4 indexed selector, uint64 gasLimit, uint32 remainingQuota);
    event PolicySet(address indexed target, bytes4 indexed selector, bool allowed, uint64 maxGasLimit);
    event AccountSet(address indexed account, bool authorized, uint32 quota);
    event CooldownSet(uint64 seconds_);
    event MaxFeeSet(uint256 maxFeePerGas);
    event PausedSet(bool paused);
    event OwnerTransferred(address indexed from, address indexed to);

    // --------------------------------------------------------------- storage
    struct Policy {
        bool allowed;
        uint64 maxGasLimit;
    }

    struct Account {
        bool authorized;
        uint32 remaining;   // sponsored requests left; fixed, no automatic top-up
        uint64 lastAt;      // timestamp of last accepted request
    }

    address public owner;
    bool public paused;
    uint64 public cooldown;          // seconds between sponsored requests per account
    uint256 public maxFeePerGasCap;  // ceiling for ctx.maxFeePerGas (wei)

    mapping(address target => mapping(bytes4 selector => Policy)) public policies;
    mapping(address account => Account) public accounts;

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    constructor(uint64 cooldownSeconds, uint256 maxFeePerGasCap_) {
        owner = msg.sender;
        cooldown = cooldownSeconds;
        maxFeePerGasCap = maxFeePerGasCap_;
    }

    // ----------------------------------------------------------- the policy
    /// @inheritdoc ISponsor
    function willPay(PaymentContext calldata ctx) external returns (bool) {
        if (paused) revert Paused();
        if (ctx.sender != msg.sender) revert SenderMismatch();
        if (ctx.chainId != block.chainid) revert WrongChain();

        if (ctx.calls.length != 1) revert BadCallShape();
        Call calldata c = ctx.calls[0];
        if (c.value != 0) revert ValueNotAllowed();
        if (c.data.length < 4) revert BadCallShape();
        bytes4 selector = bytes4(c.data[0:4]);

        Policy memory p = policies[c.to][selector];
        if (!p.allowed) revert TargetNotAllowed();
        if (ctx.gasLimit == 0) revert GasLimitZero();
        if (ctx.gasLimit > p.maxGasLimit) revert GasLimitTooHigh();
        if (ctx.maxFeePerGas > maxFeePerGasCap) revert FeeTooHigh();

        Account storage a = accounts[msg.sender];
        if (!a.authorized) revert NotAuthorized();
        if (a.remaining == 0) revert QuotaExhausted();
        if (a.lastAt != 0 && block.timestamp < uint256(a.lastAt) + cooldown) revert CooldownActive();

        unchecked {
            a.remaining -= 1;
        }
        a.lastAt = uint64(block.timestamp);

        emit Sponsored(msg.sender, c.to, selector, ctx.gasLimit, a.remaining);
        return true;
    }

    // ---------------------------------------------------------------- ERC165
    function supportsInterface(bytes4 interfaceId) external pure returns (bool) {
        return interfaceId == 0x01ffc9a7 || interfaceId == 0x1e0cf379;
    }

    // ----------------------------------------------------------------- admin
    function setPolicy(address target, bytes4 selector, bool allowed, uint64 maxGasLimit) external onlyOwner {
        if (target == address(0)) revert ZeroAddress();
        policies[target][selector] = Policy(allowed, maxGasLimit);
        emit PolicySet(target, selector, allowed, maxGasLimit);
    }

    function setAccount(address account, bool authorized, uint32 quota) external onlyOwner {
        if (account == address(0)) revert ZeroAddress();
        Account storage a = accounts[account];
        a.authorized = authorized;
        a.remaining = quota;
        emit AccountSet(account, authorized, quota);
    }

    function setCooldown(uint64 seconds_) external onlyOwner {
        cooldown = seconds_;
        emit CooldownSet(seconds_);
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
}
