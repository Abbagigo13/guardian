// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Pharos native sponsored transaction (type 0x53) payer interface.
/// Source of truth: PharosNetwork/pharos-proposal, proposals/sponsored_transaction.md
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
    uint256 maxPriorityFeePerGas;
    Call[] calls;
    bytes payerData;
}

interface IERC165 {
    function supportsInterface(bytes4 interfaceId) external view returns (bool);
}

/// @dev Interface id of ISponsor is 0x1e0cf379 (the selector of willPay).
interface ISponsor {
    function willPay(PaymentContext calldata ctx) external returns (bool willing);
}
