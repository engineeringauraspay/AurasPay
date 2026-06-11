use anchor_lang::prelude::*;
use anchor_lang::system_program;

use crate::constants::{BPS_DENOMINATOR, FEE_BPS, PLATFORM_FEE_WALLET};
use crate::error::ErrorCode;

/// Splits a native SOL payment:
///   - (amount * 9900 / 10000) → merchant  (99%)
///   - (amount - merchant_amount)  → platform (1%)
///
/// Integer division is used throughout — no floating point.
/// The platform receives the remainder after the merchant share is floored,
/// so dust always goes to the platform, never lost.
pub fn handler(ctx: Context<SplitPayment>, amount: u64) -> Result<()> {
    require!(amount > 0, ErrorCode::ZeroAmount);
    // Minimum 100 lamports so both sides receive at least 1 lamport
    require!(amount >= 100, ErrorCode::AmountTooSmall);

    let merchant_bps = BPS_DENOMINATOR
        .checked_sub(FEE_BPS)
        .ok_or(ErrorCode::ArithmeticOverflow)?;

    let merchant_amount = amount
        .checked_mul(merchant_bps)
        .ok_or(ErrorCode::ArithmeticOverflow)?
        .checked_div(BPS_DENOMINATOR)
        .ok_or(ErrorCode::ArithmeticOverflow)?;

    // Platform gets exact remainder — avoids any lamport loss from rounding
    let platform_amount = amount
        .checked_sub(merchant_amount)
        .ok_or(ErrorCode::ArithmeticOverflow)?;

    // Transfer 99% to merchant
    system_program::transfer(
        CpiContext::new(
            ctx.accounts.system_program.key(),
            system_program::Transfer {
                from: ctx.accounts.payer.to_account_info(),
                to: ctx.accounts.merchant.to_account_info(),
            },
        ),
        merchant_amount,
    )?;

    // Transfer 1% to platform fee wallet
    system_program::transfer(
        CpiContext::new(
            ctx.accounts.system_program.key(),
            system_program::Transfer {
                from: ctx.accounts.payer.to_account_info(),
                to: ctx.accounts.platform.to_account_info(),
            },
        ),
        platform_amount,
    )?;

    emit!(PaymentSplitEvent {
        payer: ctx.accounts.payer.key(),
        merchant: ctx.accounts.merchant.key(),
        platform: ctx.accounts.platform.key(),
        total_amount: amount,
        merchant_amount,
        platform_amount,
    });

    msg!(
        "Payment split: {} lamports total → {} merchant, {} platform",
        amount,
        merchant_amount,
        platform_amount
    );

    Ok(())
}

#[derive(Accounts)]
pub struct SplitPayment<'info> {
    /// The customer paying — must sign the transaction
    #[account(mut)]
    pub payer: Signer<'info>,

    /// The merchant receiving 99% of the payment
    /// CHECK: validated by backend before building the transaction
    #[account(mut)]
    pub merchant: UncheckedAccount<'info>,

    /// The platform fee wallet receiving 1% — enforced on-chain
    /// CHECK: constrained to the hardcoded PLATFORM_FEE_WALLET constant
    #[account(
        mut,
        constraint = platform.key().to_string() == PLATFORM_FEE_WALLET
            @ ErrorCode::InvalidPlatformWallet
    )]
    pub platform: UncheckedAccount<'info>,

    pub system_program: Program<'info, System>,
}

#[event]
pub struct PaymentSplitEvent {
    pub payer: Pubkey,
    pub merchant: Pubkey,
    pub platform: Pubkey,
    pub total_amount: u64,
    pub merchant_amount: u64,
    pub platform_amount: u64,
}
