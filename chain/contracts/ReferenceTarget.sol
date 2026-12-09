// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Tiny test target mirroring the challenge's reference app:
/// positive integers succeed, 0 reverts at the application level.
contract ReferenceTarget {
    uint256 public total;
    event Executed(address indexed caller, uint256 value);

    function execute(uint256 x) external {
        require(x > 0, "zero");
        total += x;
        emit Executed(msg.sender, x);
    }
}
