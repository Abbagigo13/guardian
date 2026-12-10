// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @dev Local-test stand-in for the Pharos SponsorRegistry (not deployed anywhere).
contract MockRegistry {
    mapping(address => uint256) public lockedBalanceOf;
    mapping(address => uint256) public maxGasPriceOf;
    mapping(address => uint256) public pending;

    function setMaxGasPrice(uint256 p) external { maxGasPriceOf[msg.sender] = p; }
    function lock() external payable { lockedBalanceOf[msg.sender] += msg.value; }
    function lockFor(address s) external payable { lockedBalanceOf[s] += msg.value; }
    function withdraw(uint256 a) external { require(a == lockedBalanceOf[msg.sender], "full"); lockedBalanceOf[msg.sender] = 0; pending[msg.sender] = a; }
    function claim() external { uint256 a = pending[msg.sender]; pending[msg.sender] = 0; (bool ok,) = msg.sender.call{value: a}(""); require(ok); }
    function withdrawalOf(address s) external view returns (uint256, uint256) { return (pending[s], 0); }
}
