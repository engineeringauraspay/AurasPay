// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/**
 * @title  AurasPaySplitter
 * @notice Atomic 99/1 payment splitter for the AurasPay gateway.
 *
 *         Every payment routed through this contract is split in a single
 *         transaction — no funds are ever held by the contract:
 *
 *           Customer sends 1 ETH (or 100 USDC)
 *             → 0.99 ETH  (99 USDC)  to merchant   (instantly)
 *             → 0.01 ETH  (1  USDC)  to platform   (instantly)
 *
 *         Gas is paid by the customer (msg.sender) — merchant and platform
 *         wallets are never charged gas fees.
 *
 *         Mirrors the logic of the Solana AurasPay contract
 *         (program ID: 2c2Qv6eTQ43tWHEnwmMwByjWUJoneAoUh2yY9zPghyx7).
 */
contract AurasPaySplitter {
    using SafeERC20 for IERC20;

    // ─── Constants ────────────────────────────────────────────────────────────

    /// @dev 1% expressed in basis points (100 / 10_000 = 0.01)
    uint256 public constant FEE_BPS       = 100;
    uint256 public constant BPS_DENOMINATOR = 10_000;

    // ─── Immutable state ──────────────────────────────────────────────────────

    /**
     * @notice Platform fee wallet — receives 1% of every payment.
     * @dev    Set once in the constructor; stored in bytecode (not storage).
     *         Cannot be changed after deployment without redeploying the contract.
     *         Mirrors PLATFORM_FEE_WALLET constant in the Solana contract.
     */
    address public immutable platformWallet;

    // ─── Events ───────────────────────────────────────────────────────────────

    /**
     * @notice Emitted after every successful ETH split.
     */
    event PaymentSplit(
        address indexed payer,
        address indexed merchant,
        address indexed platform,
        uint256 totalAmount,
        uint256 merchantAmount,
        uint256 platformAmount
    );

    /**
     * @notice Emitted after every successful ERC-20 token split.
     */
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
    error AmountTooSmall();       // minimum 100 wei / token units
    error InvalidMerchant();
    error InvalidToken();
    error TransferFailed();

    // ─── Constructor ──────────────────────────────────────────────────────────

    /**
     * @param _platformWallet  Address that will receive 1% on every payment.
     *                         Must be a non-zero address. Cannot be changed later.
     */
    constructor(address _platformWallet) {
        require(_platformWallet != address(0), "AurasPaySplitter: zero platform wallet");
        platformWallet = _platformWallet;
    }

    // ─── External functions ───────────────────────────────────────────────────

    /**
     * @notice Split a native ETH payment: 99% to merchant, 1% to platform.
     *
     * @dev    The full msg.value is the payment amount.
     *         Integer division floors the merchant share; the remainder
     *         (any dust from rounding) goes to the platform — no wei is lost.
     *         Uses low-level `call` instead of `transfer` to support merchant
     *         wallets that are smart contracts (e.g. Gnosis Safe, exchanges).
     *
     * @param merchant  Wallet address that receives 99% of the payment.
     */
    function splitPayment(address payable merchant) external payable {
        if (msg.value == 0)   revert ZeroAmount();
        if (msg.value < 100)  revert AmountTooSmall();
        if (merchant == address(0)) revert InvalidMerchant();

        uint256 platformAmount = (msg.value * FEE_BPS) / BPS_DENOMINATOR;
        uint256 merchantAmount = msg.value - platformAmount; // remainder → merchant

        // Transfer 99% to merchant
        (bool sentMerchant, ) = merchant.call{value: merchantAmount}("");
        if (!sentMerchant) revert TransferFailed();

        // Transfer 1% to platform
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
     * @notice Split an ERC-20 token payment (USDC / USDT): 99% to merchant, 1% to platform.
     *
     * @dev    The caller must have approved this contract to spend `amount` tokens
     *         before calling this function (standard ERC-20 allowance pattern).
     *         Two transferFrom calls are made — if either fails the tx reverts
     *         and the customer keeps their tokens.
     *
     * @param token     ERC-20 token contract address (USDC / USDT).
     * @param merchant  Wallet address that receives 99% of the payment.
     * @param amount    Total token amount in the token's native units
     *                  (e.g. 100_000_000 for 100 USDC at 6 decimals).
     */
    function splitTokenPayment(
        address token,
        address merchant,
        uint256 amount
    ) external {
        if (amount == 0)            revert ZeroAmount();
        if (amount < 100)           revert AmountTooSmall();
        if (merchant == address(0)) revert InvalidMerchant();
        if (token == address(0))    revert InvalidToken();

        uint256 platformAmount = (amount * FEE_BPS) / BPS_DENOMINATOR;
        uint256 merchantAmount = amount - platformAmount; // remainder → merchant

        IERC20 erc20 = IERC20(token);

        // safeTransferFrom handles non-standard tokens like USDT that return no bool
        erc20.safeTransferFrom(msg.sender, merchant, merchantAmount);
        erc20.safeTransferFrom(msg.sender, platformWallet, platformAmount);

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
     * @dev Reject plain ETH transfers (no calldata) to prevent accidental sends.
     *      All ETH must come through splitPayment().
     */
    receive() external payable {
        revert("Use splitPayment()");
    }
}
