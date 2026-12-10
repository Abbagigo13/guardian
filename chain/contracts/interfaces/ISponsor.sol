// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Pharos Atlantic 8-field native sponsorship interface (willPay selector 0x1e0cf379).
/// Field layout matches the official starter kit's ISponsor.sol (Atlantic v0.19.0).
struct Call {
    address to;
    uint256 value;
    bytes data;
}

struct PaymentContext {
    uint256 chainId;
    address sender;
    uint64 nonce;
    uint64 gasLimit;
    uint256 maxFeePerGas;
    uint256 effectivePriorityFeePerGas;
    Call[] calls;
    bytes payerData;
}

interface ISponsor {
    /// @dev Writes persist only if this returns canonical `true`.
    function willPay(PaymentContext calldata ctx) external returns (bool);
}

interface ISponsorRegistry {
    function lock() external payable;
    function lockFor(address sponsor) external payable;
    function lockedBalanceOf(address sponsor) external view returns (uint256);
    function setMaxGasPrice(uint256 maxGasPrice) external;
    function maxGasPriceOf(address sponsor) external view returns (uint256);
    function withdraw(uint256 amount) external;
    function claim() external;
    function withdrawalOf(address sponsor) external view returns (uint256 amount, uint256 readyBlock);
}
