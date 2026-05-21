// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract ZakatDonation is Ownable {

    IERC20 public zakatToken;
    uint256 public totalDonations;

    struct Donation {
        address donor;
        uint256 amount;
        uint256 timestamp;
    }

    Donation[] public donations;

    event DonationReceived(
        address indexed donor,
        uint256 amount,
        uint256 timestamp
    );

    event Withdrawal(
        address indexed owner,
        uint256 amount
    );

    constructor(address tokenAddress) Ownable(msg.sender) {
        zakatToken = IERC20(tokenAddress);
    }

    function donate(uint256 amount) public {
        require(amount > 0, "Amount must be greater than 0");

        bool success = zakatToken.transferFrom(
            msg.sender,
            address(this),
            amount
        );

        require(success, "Transfer failed");

        donations.push(
            Donation(
                msg.sender,
                amount,
                block.timestamp
            )
        );

        totalDonations += amount;

        emit DonationReceived(
            msg.sender,
            amount,
            block.timestamp
        );
    }

    function withdraw(uint256 amount) public onlyOwner {

        require(
            zakatToken.balanceOf(address(this)) >= amount,
            "Insufficient balance"
        );

        bool success = zakatToken.transfer(
            owner(),
            amount
        );

        require(success, "Withdrawal failed");

        emit Withdrawal(
            owner(),
            amount
        );
    }

    function getDonationsCount() public view returns (uint256) {
        return donations.length;
    }
}