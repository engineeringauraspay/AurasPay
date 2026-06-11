// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/**
 * @title  AurasPaySplitterBNB
 * @notice Atomic 99/1 payment splitter for the AurasPay gateway on BNB Smart Chain.
 *
 *         Every payment routed through this contract is split in a single
 *         transaction — no funds are ever held by the contract:
 *
 *           Customer sends 1 BNB (or 100 USDT)
 *             → 0.99 BNB  (99 USDT)  to merchant   (instantly)
 *             → 0.01 BNB  (1  USDT)  to platform   (instantly)
 *
 *         BEP-20 tokens (USDT, USDC) use 18 decimals on BSC — unlike
 *         Ethereum where they use 6 decimals. Amount values must be passed
 *         in the token's native units (18 decimals for BSC USDT/USDC).
 *
 *         Gas is paid by the customer (msg.sender). Merchant and platform
 *         wallets are never charged gas fees.
 *
 *         Mirrors AurasPaySplitter (Ethereum) and AurasPaySplitterTron (Tron).
 */
contract AurasPaySplitterBNB {
    using SafeERC20 for IERC20;

    // ─── Constants ────────────────────────────────────────────────────────────

    /// @dev 1% expressed in basis points (100 / 10_000 = 0.01)
    uint256 public constant FEE_BPS         = 100;
    uint256 public constant BPS_DENOMINATOR = 10_000;

    // ─── Immutable state ──────────────────────────────────────────────────────

    /**
     * @notice Platform fee wallet — receives 1% of every payment.
     * @dev    Set once in the constructor; stored in bytecode (not storage).
     *         Cannot be changed after deployment without redeploying the contract.
     */
    address public immutable platformWallet;

    // ─── Events ───────────────────────────────────────────────────────────────

    event PaymentSplit(
        address indexed payer,
        address indexed merchant,
        address indexed platform,
        uint256 totalAmount,
        uint256 merchantAmount,
        uint256 platformAmount
    );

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
    error AmountTooSmall();
    error InvalidMerchant();
    error InvalidToken();
    error TransferFailed();

    // ─── Constructor ──────────────────────────────────────────────────────────

    constructor(address _platformWallet) {
        require(_platformWallet != address(0), "AurasPaySplitterBNB: zero platform wallet");
        platformWallet = _platformWallet;
    }

    // ─── External functions ───────────────────────────────────────────────────

    /**
     * @notice Split a native BNB payment: 99% to merchant, 1% to platform.
     *
     * @dev    Uses low-level `call` instead of `transfer` to support merchant
     *         wallets that are smart contracts (e.g. multi-sigs, exchanges).
     *         Integer division floors the merchant share; remainder (dust)
     *         goes to platform — no wei is lost.
     *
     * @param merchant  Wallet address that receives 99% of the payment.
     */
    function splitPayment(address payable merchant) external payable {
        if (msg.value == 0)          revert ZeroAmount();
        if (msg.value < 100)         revert AmountTooSmall();
        if (merchant == address(0))  revert InvalidMerchant();

        uint256 platformAmount = (msg.value * FEE_BPS) / BPS_DENOMINATOR;
        uint256 merchantAmount = msg.value - platformAmount;

        (bool sentMerchant, ) = merchant.call{value: merchantAmount}("");
        if (!sentMerchant) revert TransferFailed();

        (bool sentPlatform, ) = payable(platformWallet).call{value: platformAmount}("");
        if (!sentPlatform) revert TransferFailed();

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
     * @notice Split a BEP-20 token payment (USDT / USDC): 99% to merchant, 1% to platform.
     *
     * @dev    BSC USDT and USDC use 18 decimals (unlike Ethereum's 6 decimals).
     *         The caller must approve this contract to spend `amount` tokens before
     *         calling this function (standard BEP-20 allowance pattern).
     *
     *         BSC Mainnet token addresses:
     *           USDT: 0x55d398326f99059fF775485246999027B3197955
     *           USDC: 0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d
     *
     * @param token     BEP-20 token contract address.
     * @param merchant  Wallet address that receives 99% of the payment.
     * @param amount    Total token amount in the token's native units (18 decimals).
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
        uint256 merchantAmount = amount - platformAmount;

        IERC20 bep20 = IERC20(token);

        bep20.safeTransferFrom(msg.sender, merchant, merchantAmount);
        bep20.safeTransferFrom(msg.sender, platformWallet, platformAmount);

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

    /// @dev Reject plain BNB transfers to prevent accidental sends.
    receive() external payable {
        revert("Use splitPayment()");
    }
}
