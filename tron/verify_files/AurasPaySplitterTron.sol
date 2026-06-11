// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/**
 * @title  AurasPaySplitterTron
 * @notice Atomic 99/1 payment splitter for the AurasPay gateway on Tron.
 *
 *         Every payment routed through this contract is split in a single
 *         transaction — no funds are ever held by the contract:
 *
 *           Customer sends 1 TRX (or 100 USDT TRC-20)
 *             → 0.99 TRX  (99 USDT)  to merchant   (instantly)
 *             → 0.01 TRX  (1  USDT)  to platform   (instantly)
 *
 *         Gas (energy) is paid by the customer — merchant and platform
 *         wallets are never charged fees.
 *
 *         Mirrors the logic of:
 *           • Solana:   program 2c2Qv6eTQ43tWHEnwmMwByjWUJoneAoUh2yY9zPghyx7
 *           • Ethereum: AurasPaySplitter.sol
 */
contract AurasPaySplitterTron {
    using SafeERC20 for IERC20;

    // ─── Constants ────────────────────────────────────────────────────────────

    /// @dev 1% expressed in basis points (100 / 10_000 = 0.01)
    uint256 public constant FEE_BPS        = 100;
    uint256 public constant BPS_DENOMINATOR = 10_000;

    // ─── Immutable state ──────────────────────────────────────────────────────

    /**
     * @notice Platform fee wallet — receives 1% of every payment.
     * @dev    Set once in constructor; stored in bytecode (not storage).
     *         Cannot be changed after deployment without redeploying.
     */
    address public immutable platformWallet;

    // ─── Events ───────────────────────────────────────────────────────────────

    /// @notice Emitted after every successful TRX split.
    event PaymentSplit(
        address indexed payer,
        address indexed merchant,
        address indexed platform,
        uint256 totalAmount,
        uint256 merchantAmount,
        uint256 platformAmount
    );

    /// @notice Emitted after every successful TRC-20 token split.
    event TokenPaymentSplit(
        address indexed payer,
        address indexed token,
        address indexed merchant,
        address          platform,
        uint256 totalAmount,
        uint256 merchantAmount,
        uint256 platformAmount
    );

    // ─── Errors ───────────────────────────────────────────────────────────────

    error ZeroAmount();
    error AmountTooSmall();     // minimum 100 SUN / token units
    error InvalidMerchant();
    error InvalidToken();

    // ─── Constructor ──────────────────────────────────────────────────────────

    /**
     * @param _platformWallet  Address that will receive 1% on every payment.
     *                         Must be non-zero. Cannot be changed after deployment.
     */
    constructor(address _platformWallet) {
        require(_platformWallet != address(0), "AurasPaySplitterTron: zero platform wallet");
        platformWallet = _platformWallet;
    }

    // ─── External functions ───────────────────────────────────────────────────

    /**
     * @notice Split a native TRX payment: 99% to merchant, 1% to platform.
     *
     * @dev    msg.value is in SUN (1 TRX = 1,000,000 SUN).
     *         Integer division floors merchant share; remainder goes to platform
     *         so no SUN is ever lost to rounding.
     *         On TVM, .transfer() has no gas stipend limit — safe for smart-contract
     *         merchant wallets (unlike Ethereum where .call{} is preferred).
     *
     * @param  merchant  Wallet address that receives 99% of msg.value.
     */
    function splitPayment(address payable merchant) external payable {
        if (msg.value == 0)          revert ZeroAmount();
        if (msg.value < 100)         revert AmountTooSmall();
        if (merchant == address(0))  revert InvalidMerchant();

        uint256 platformAmount = (msg.value * FEE_BPS) / BPS_DENOMINATOR;
        uint256 merchantAmount = msg.value - platformAmount; // remainder → merchant

        merchant.transfer(merchantAmount);
        payable(platformWallet).transfer(platformAmount);

        emit PaymentSplit(
            msg.sender,
            merchant,
            platformWallet,
            msg.value,
            merchantAmount,
            platformAmount
        );
    }

    /**
     * @notice Split a TRC-20 token payment (USDT etc): 99% to merchant, 1% to platform.
     *
     * @dev    Caller must approve this contract to spend `amount` tokens before calling.
     *         safeTransferFrom handles non-standard TRC-20 tokens like USDT that do not
     *         return a bool on transfer.
     *         USDT TRC-20 mainnet address: TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t
     *
     * @param  token     TRC-20 contract address.
     * @param  merchant  Wallet address that receives 99% of `amount`.
     * @param  amount    Total amount in token's native units (e.g. 100_000_000 = 100 USDT at 6 decimals).
     */
    function splitTokenPayment(
        address token,
        address merchant,
        uint256 amount
    ) external {
        if (amount == 0)             revert ZeroAmount();
        if (amount < 100)            revert AmountTooSmall();
        if (merchant == address(0))  revert InvalidMerchant();
        if (token == address(0))     revert InvalidToken();

        uint256 platformAmount = (amount * FEE_BPS) / BPS_DENOMINATOR;
        uint256 merchantAmount = amount - platformAmount; // remainder → merchant

        IERC20 trc20 = IERC20(token);
        trc20.safeTransferFrom(msg.sender, merchant, merchantAmount);
        trc20.safeTransferFrom(msg.sender, platformWallet, platformAmount);

        emit TokenPaymentSplit(
            msg.sender,
            token,
            merchant,
            platformWallet,
            amount,
            merchantAmount,
            platformAmount
        );
    }

    // ─── Safety ───────────────────────────────────────────────────────────────

    /**
     * @dev Reject plain TRX transfers (no calldata) to prevent accidental sends.
     *      All TRX must come through splitPayment().
     */
    receive() external payable {
        revert("Use splitPayment()");
    }
}
